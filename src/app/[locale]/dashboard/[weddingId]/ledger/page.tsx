import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { giftsLedger } from "@/db/schema";
import { ChongDaiLedger } from "@/components/dashboard/ChongDaiLedger";
import { requireWedding } from "@/server/access";

export default async function LedgerPage({ params }: { params: Promise<{ weddingId: string }> }) {
  const { weddingId } = await params;
  const { wedding } = await requireWedding(weddingId);
  const rows = await db.select().from(giftsLedger).where(eq(giftsLedger.weddingId, wedding.id)).orderBy(desc(giftsLedger.createdAt));
  return (
    <ChongDaiLedger
      weddingId={wedding.id}
      rows={rows.map((r) => ({
        id: r.id, giverName: r.giverName, amountUsd: Number(r.amountUsd), amountKhr: r.amountKhr, method: r.method,
        note: r.note, recordedBy: r.recordedBy, createdAt: r.createdAt.toISOString(),
      }))}
    />
  );
}
