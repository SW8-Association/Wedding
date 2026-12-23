import "server-only";
import { and, count, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { giftsLedger, guests, rsvps, wishes } from "@/db/schema";

export async function getWeddingStats(weddingId: string) {
  const [[g], rsvpRows, [gift], [wish], [anonCheckins]] = await Promise.all([
    db.select({
      total: count(),
      opened: sql<number>`count(*) filter (where ${guests.openCount} > 0)`.mapWith(Number),
      checkedIn: sql<number>`count(*) filter (where ${guests.checkedInAt} is not null)`.mapWith(Number),
      invitedSeats: sql<number>`coalesce(sum(${guests.maxPartySize}), 0)`.mapWith(Number),
    }).from(guests).where(eq(guests.weddingId, weddingId)),
    db.select({ attendance: rsvps.attendance, n: count(), people: sql<number>`coalesce(sum(${rsvps.partySize}), 0)`.mapWith(Number) })
      .from(rsvps).where(eq(rsvps.weddingId, weddingId)).groupBy(rsvps.attendance),
    db.select({
      n: count(),
      usd: sql<number>`coalesce(sum(${giftsLedger.amountUsd}), 0)`.mapWith(Number),
      khr: sql<number>`coalesce(sum(${giftsLedger.amountKhr}), 0)`.mapWith(Number),
    }).from(giftsLedger).where(eq(giftsLedger.weddingId, weddingId)),
    db.select({ n: count(), pending: sql<number>`count(*) filter (where not ${wishes.approved})`.mapWith(Number) })
      .from(wishes).where(eq(wishes.weddingId, weddingId)),
    db.select({ n: count() }).from(rsvps).where(and(eq(rsvps.weddingId, weddingId), isNull(rsvps.guestId), isNotNull(rsvps.checkedInAt))),
  ]);
  const by = (a: string) => rsvpRows.find((r) => r.attendance === a) ?? { n: 0, people: 0 };
  const [guestRsvps] = await db.select({ n: count() }).from(rsvps).where(and(eq(rsvps.weddingId, weddingId), isNotNull(rsvps.guestId)));
  return {
    guests: g.total,
    opened: g.opened,
    invitedSeats: g.invitedSeats,
    checkedIn: g.checkedIn + anonCheckins.n,
    attending: by("attending"),
    maybe: by("maybe"),
    declined: by("declined"),
    noResponse: Math.max(0, g.total - guestRsvps.n),
    gifts: gift,
    wishes: wish,
  };
}
