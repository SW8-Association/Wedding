import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { banquetTables, guests } from "@/db/schema";
import { QrCheckInScanner } from "@/components/dashboard/QrCheckInScanner";
import { requireWedding } from "@/server/access";

export default async function CheckinPage({ params }: { params: Promise<{ weddingId: string }> }) {
  const { weddingId } = await params;
  const { wedding } = await requireWedding(weddingId);
  const rows = await db.select({ g: guests, t: banquetTables }).from(guests)
    .leftJoin(banquetTables, eq(banquetTables.id, guests.tableId))
    .where(eq(guests.weddingId, wedding.id)).orderBy(asc(guests.fullName));
  return (
    <QrCheckInScanner
      weddingId={wedding.id}
      guests={rows.map(({ g, t }) => ({ id: g.id, name: `${g.honorific} ${g.fullName}`, table: t ? `#${t.tableNumber}` : null, checkedIn: !!g.checkedInAt }))}
    />
  );
}
