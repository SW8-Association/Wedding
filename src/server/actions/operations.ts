"use server";

import { and, eq, isNull } from "drizzle-orm";
import { hasReceptionPass } from "@/lib/rsvp-pass";
import { z } from "zod";
import { db } from "@/db";
import { banquetTables, giftsLedger, guests, rsvps, weddings, wishes } from "@/db/schema";
import { checkinSchema, giftSchema } from "@/lib/validators/operations";
import { fail, requireWedding, type ActionResult } from "../access";

const isUniqueViolation = (e: unknown) => (e as { cause?: { code?: string } })?.cause?.code === "23505" || (e as { code?: string })?.code === "23505";

// ---------------------------------------------------------------- Tables
const tableSchema = z.object({
  tableNumber: z.coerce.number().int().min(1).max(999),
  label: z.string().trim().min(1).max(80),
  capacity: z.coerce.number().int().min(1).max(30),
  zone: z.string().trim().max(40).optional(),
});

export async function upsertTable(weddingId: string, tableId: string | null, input: unknown): Promise<ActionResult> {
  await requireWedding(weddingId);
  const p = tableSchema.safeParse(input);
  if (!p.success) return fail(`${p.error.issues[0].path.join(".")}: ${p.error.issues[0].message}`);
  try {
    if (tableId) await db.update(banquetTables).set(p.data).where(and(eq(banquetTables.id, tableId), eq(banquetTables.weddingId, weddingId)));
    else await db.insert(banquetTables).values({ ...p.data, weddingId });
  } catch (e) {
    if (isUniqueViolation(e)) return fail("table_number_taken");
    throw e;
  }
  return { ok: true };
}

export async function deleteTable(weddingId: string, tableId: string): Promise<ActionResult> {
  await requireWedding(weddingId);
  await db.delete(banquetTables).where(and(eq(banquetTables.id, tableId), eq(banquetTables.weddingId, weddingId)));
  return { ok: true };
}

export async function assignGuest(weddingId: string, guestId: string, tableId: string | null): Promise<ActionResult> {
  await requireWedding(weddingId);
  if (tableId) {
    const [t] = await db.select({ id: banquetTables.id }).from(banquetTables).where(and(eq(banquetTables.id, tableId), eq(banquetTables.weddingId, weddingId)));
    if (!t) return fail("invalid table");
  }
  await db.update(guests).set({ tableId }).where(and(eq(guests.id, guestId), eq(guests.weddingId, weddingId)));
  return { ok: true };
}

// ---------------------------------------------------------------- Check-in
export interface CheckInResult {
  ok: true;
  guestId: string | null;
  name: string;
  partySize: number;
  table: string | null;
  alreadyCheckedIn: boolean;
}

/** Accepts a reception pass code, a bare invite token, or a scanned invitation URL (…?g=token). */
export async function checkIn(weddingId: string, rawCode: string): Promise<CheckInResult | { ok: false; error: string }> {
  await requireWedding(weddingId);
  const p = checkinSchema.safeParse({ code: rawCode });
  if (!p.success) return { ok: false, error: "not_found" };
  let code = p.data.code;
  try { code = new URL(code).searchParams.get("g") ?? code; } catch { /* not a URL */ }

  const [pass] = await db.select().from(rsvps).where(and(eq(rsvps.weddingId, weddingId), eq(rsvps.qrPassCode, code.toUpperCase()))).limit(1);
  if (pass && !hasReceptionPass(pass)) return { ok: false, error: "not_found" };
  const [guest] = pass?.guestId
    ? await db.select().from(guests).where(eq(guests.id, pass.guestId)).limit(1)
    : pass ? [] : await db.select().from(guests).where(and(eq(guests.weddingId, weddingId), eq(guests.inviteToken, code))).limit(1);
  if (!pass && !guest) return { ok: false, error: "not_found" };
  return markCheckedIn(weddingId, guest ?? null, pass ?? null);
}

export async function checkInGuest(weddingId: string, guestId: string) {
  await requireWedding(weddingId);
  const [guest] = await db.select().from(guests).where(and(eq(guests.id, guestId), eq(guests.weddingId, weddingId))).limit(1);
  if (!guest) return { ok: false as const, error: "not_found" };
  return markCheckedIn(weddingId, guest, null);
}

async function markCheckedIn(
  weddingId: string,
  guest: typeof guests.$inferSelect | null,
  pass: typeof rsvps.$inferSelect | null,
): Promise<CheckInResult> {
  const rsvp = pass ?? (guest ? (await db.select().from(rsvps).where(eq(rsvps.guestId, guest.id)).limit(1))[0] ?? null : null);
  const already = !!(guest?.checkedInAt ?? rsvp?.checkedInAt);
  const now = new Date();
  if (guest) await db.update(guests).set({ checkedInAt: now }).where(and(eq(guests.id, guest.id), isNull(guests.checkedInAt)));
  if (rsvp) await db.update(rsvps).set({ checkedInAt: now }).where(and(eq(rsvps.id, rsvp.id), isNull(rsvps.checkedInAt)));
  const [table] = guest?.tableId ? await db.select().from(banquetTables).where(eq(banquetTables.id, guest.tableId)).limit(1) : [];
  return {
    ok: true,
    guestId: guest?.id ?? null,
    name: guest ? `${guest.honorific} ${guest.fullName}` : rsvp!.responderName,
    partySize: rsvp && rsvp.attendance !== "declined" ? rsvp.partySize : guest?.maxPartySize ?? 1,
    table: table ? `${table.tableNumber} — ${table.label}` : null,
    alreadyCheckedIn: already,
  };
}

// ---------------------------------------------------------------- Chong Dai ledger
export async function addGift(weddingId: string, input: unknown): Promise<ActionResult> {
  const { user } = await requireWedding(weddingId);
  const p = giftSchema.safeParse(input);
  if (!p.success) return fail(p.error.issues[0].message);
  if (p.data.guestId) {
    const [g] = await db.select({ id: guests.id }).from(guests).where(and(eq(guests.id, p.data.guestId), eq(guests.weddingId, weddingId)));
    if (!g) return fail("invalid guest");
  }
  await db.insert(giftsLedger).values({
    ...p.data, weddingId, guestId: p.data.guestId || null, amountUsd: p.data.amountUsd.toFixed(2), note: p.data.note || null, recordedBy: user.email,
  });
  return { ok: true };
}

export async function deleteGift(weddingId: string, giftId: string): Promise<ActionResult> {
  await requireWedding(weddingId);
  await db.delete(giftsLedger).where(and(eq(giftsLedger.id, giftId), eq(giftsLedger.weddingId, weddingId)));
  return { ok: true };
}

// ---------------------------------------------------------------- Wishes moderation
export async function setWishApproved(weddingId: string, wishId: string, approved: boolean): Promise<ActionResult> {
  await requireWedding(weddingId);
  await db.update(wishes).set({ approved }).where(and(eq(wishes.id, wishId), eq(wishes.weddingId, weddingId)));
  return { ok: true };
}

export async function deleteWish(weddingId: string, wishId: string): Promise<ActionResult> {
  await requireWedding(weddingId);
  await db.delete(wishes).where(and(eq(wishes.id, wishId), eq(wishes.weddingId, weddingId)));
  return { ok: true };
}

export async function setAutoApprove(weddingId: string, value: boolean): Promise<ActionResult> {
  await requireWedding(weddingId);
  await db.update(weddings).set({ autoApproveWishes: value }).where(eq(weddings.id, weddingId));
  return { ok: true };
}
