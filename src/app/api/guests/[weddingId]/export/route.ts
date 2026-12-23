import { asc, eq } from "drizzle-orm";
import * as XLSX from "xlsx";
import { db } from "@/db";
import { banquetTables, guests, rsvps } from "@/db/schema";
import { GUEST_IMPORT_HEADERS } from "@/lib/validators/guest";
import { requireWedding } from "@/server/access";

const xlsxResponse = (wb: XLSX.WorkBook, name: string) =>
  new Response(new Uint8Array(XLSX.write(wb, { type: "buffer", bookType: "xlsx" })), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${name}"`,
    },
  });

/** ?template=1 → empty bilingual import template; otherwise the full guest list with links & RSVP status. */
export async function GET(req: Request, { params }: { params: Promise<{ weddingId: string }> }) {
  const { weddingId } = await params;
  const { wedding } = await requireWedding(weddingId);
  const wb = XLSX.utils.book_new();

  if (new URL(req.url).searchParams.get("template")) {
    const ws = XLSX.utils.aoa_to_sheet([[...GUEST_IMPORT_HEADERS], ["ឯកឧត្តម", "សុខ វិបុល", "groom", "vip", "012345678", "@username", 2], ["Mrs.", "Chan Dara", "bride", "family", "", "", 3]]);
    ws["!cols"] = GUEST_IMPORT_HEADERS.map(() => ({ wch: 22 }));
    XLSX.utils.book_append_sheet(wb, ws, "Guests");
    return xlsxResponse(wb, "guest-import-template.xlsx");
  }

  const base = (process.env.NEXT_PUBLIC_APP_URL ?? new URL(req.url).origin).replace(/\/$/, "");
  const rows = await db
    .select({ g: guests, r: rsvps, t: banquetTables })
    .from(guests)
    .leftJoin(rsvps, eq(rsvps.guestId, guests.id))
    .leftJoin(banquetTables, eq(banquetTables.id, guests.tableId))
    .where(eq(guests.weddingId, wedding.id))
    .orderBy(asc(guests.createdAt));

  const ws = XLSX.utils.json_to_sheet(rows.map(({ g, r, t }) => ({
    "Honorific / គោរមងារ": g.honorific,
    "Full Name / ឈ្មោះពេញ": g.fullName,
    "Side / ខាង": g.side,
    "Group / ក្រុម": g.groupTag,
    "Phone / ទូរស័ព្ទ": g.phone ?? "",
    Telegram: g.telegramHandle ?? "",
    "Max Party / ចំនួនមនុស្ស": g.maxPartySize,
    "Table / តុ": t ? `${t.tableNumber} — ${t.label}` : "",
    "Invite Link": `${base}/${wedding.primaryLocale}/w/${wedding.slug}?g=${g.inviteToken}`,
    "Opened": g.openCount,
    "RSVP": r?.attendance ?? "",
    "Party Size": r?.partySize ?? "",
    "Session": r?.sessionChoice ?? "",
    "Note": r?.dietaryNote ?? "",
    "Checked In": g.checkedInAt ? g.checkedInAt.toISOString() : "",
  })));
  XLSX.utils.book_append_sheet(wb, ws, "Guests");
  return xlsxResponse(wb, `${wedding.slug}-guests.xlsx`);
}
