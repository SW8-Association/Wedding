import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { banquetTables, guests, rsvps } from "@/db/schema";
import { GuestCrmTable } from "@/components/dashboard/GuestCrmTable";
import { formatEnglishDate, formatKhmerSolarDate } from "@/lib/khmer/lunar-date";
import { requireWedding } from "@/server/access";

export default async function GuestsPage({ params }: { params: Promise<{ weddingId: string }> }) {
  const { weddingId } = await params;
  const { wedding } = await requireWedding(weddingId);
  const [rows, tables] = await Promise.all([
    db.select({ g: guests, r: rsvps, t: banquetTables })
      .from(guests)
      .leftJoin(rsvps, eq(rsvps.guestId, guests.id))
      .leftJoin(banquetTables, eq(banquetTables.id, guests.tableId))
      .where(eq(guests.weddingId, wedding.id))
      .orderBy(asc(guests.createdAt)),
    db.select().from(banquetTables).where(eq(banquetTables.weddingId, wedding.id)).orderBy(asc(banquetTables.tableNumber)),
  ]);
  const c = wedding.content;
  return (
    <GuestCrmTable
      ctx={{
        weddingId: wedding.id, slug: wedding.slug, primaryLocale: wedding.primaryLocale,
        coupleKm: `${c.groom.name.km} និង ${c.bride.name.km}`, coupleEn: `${c.groom.name.en || c.groom.name.km} & ${c.bride.name.en || c.bride.name.km}`,
        dateKm: formatKhmerSolarDate(wedding.weddingDate), dateEn: formatEnglishDate(wedding.weddingDate),
      }}
      tables={tables.map((t) => ({ id: t.id, label: `${t.tableNumber} — ${t.label}` }))}
      guests={rows.map(({ g, r, t }) => ({
        id: g.id, inviteToken: g.inviteToken, honorific: g.honorific, fullName: g.fullName, side: g.side, groupTag: g.groupTag,
        phone: g.phone, telegramHandle: g.telegramHandle, maxPartySize: g.maxPartySize, tableId: g.tableId,
        tableLabel: t ? `${t.tableNumber} — ${t.label}` : null, openCount: g.openCount, checkedIn: !!g.checkedInAt,
        rsvp: r?.attendance ?? null, partySize: r?.partySize ?? null,
      }))}
    />
  );
}
