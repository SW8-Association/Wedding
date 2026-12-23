import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { banquetTables, guests, rsvps } from "@/db/schema";
import { TablePlannerBoard } from "@/components/dashboard/TablePlannerBoard";
import { requireWedding } from "@/server/access";

export default async function TablesPage({ params }: { params: Promise<{ weddingId: string }> }) {
  const { weddingId } = await params;
  const { wedding } = await requireWedding(weddingId);
  const [tables, rows] = await Promise.all([
    db.select().from(banquetTables).where(eq(banquetTables.weddingId, wedding.id)).orderBy(asc(banquetTables.tableNumber)),
    db.select({ g: guests, r: rsvps }).from(guests).leftJoin(rsvps, eq(rsvps.guestId, guests.id)).where(eq(guests.weddingId, wedding.id)).orderBy(asc(guests.fullName)),
  ]);
  return (
    <TablePlannerBoard
      weddingId={wedding.id}
      tables={tables}
      guests={rows
        .filter(({ r }) => r?.attendance !== "declined")
        // Seats: the RSVP'd party size once answered, otherwise the invitation's allowance.
        .map(({ g, r }) => ({ id: g.id, name: `${g.honorific} ${g.fullName}`, tableId: g.tableId, side: g.side, seats: r ? r.partySize : g.maxPartySize }))}
    />
  );
}
