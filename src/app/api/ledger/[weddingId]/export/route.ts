import { asc, eq } from "drizzle-orm";
import * as XLSX from "xlsx";
import { db } from "@/db";
import { giftsLedger } from "@/db/schema";
import { requireWedding } from "@/server/access";

/** Chong Dai reconciliation workbook: every entry plus USD/KHR totals. */
export async function GET(_req: Request, { params }: { params: Promise<{ weddingId: string }> }) {
  const { weddingId } = await params;
  const { wedding } = await requireWedding(weddingId);
  const rows = await db.select().from(giftsLedger).where(eq(giftsLedger.weddingId, wedding.id)).orderBy(asc(giftsLedger.createdAt));

  const data: (string | number)[][] = [
    ["Date", "Giver / អ្នកជូន", "USD", "KHR", "Method", "Note", "Recorded by"],
    ...rows.map((r) => [r.createdAt.toISOString().slice(0, 16).replace("T", " "), r.giverName, Number(r.amountUsd), r.amountKhr, r.method, r.note ?? "", r.recordedBy ?? ""]),
    [],
    ["", "TOTAL / សរុប", rows.reduce((s, r) => s + Number(r.amountUsd), 0), rows.reduce((s, r) => s + r.amountKhr, 0)],
  ];
  const ws = XLSX.utils.aoa_to_sheet(data);
  ws["!cols"] = [{ wch: 17 }, { wch: 28 }, { wch: 10 }, { wch: 12 }, { wch: 12 }, { wch: 24 }, { wch: 22 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Chong Dai");
  return new Response(new Uint8Array(XLSX.write(wb, { type: "buffer", bookType: "xlsx" })), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${wedding.slug}-chong-dai.xlsx"`,
    },
  });
}
