import { z } from "zod";
import { normalizeHonorific } from "@/lib/khmer/honorifics";

export const guestInputSchema = z.object({
  honorific: z.string().trim().min(1).max(60),
  fullName: z.string().trim().min(1, "Name is required").max(120),
  side: z.enum(["groom", "bride", "mutual"]),
  groupTag: z.enum(["family", "friends", "colleagues", "vip"]),
  phone: z.string().trim().max(30).optional().nullable(),
  telegramHandle: z.string().trim().max(64).optional().nullable(),
  maxPartySize: z.coerce.number().int().min(1).max(20),
  tableId: z.string().uuid().optional().nullable(),
});
export type GuestInput = z.infer<typeof guestInputSchema>;

/** Header row for the downloadable import template (Khmer / English). */
export const GUEST_IMPORT_HEADERS = [
  "Honorific / គោរមងារ",
  "Full Name / ឈ្មោះពេញ",
  "Side / ខាង",
  "Group / ក្រុម",
  "Phone / ទូរស័ព្ទ",
  "Telegram",
  "Max Party / ចំនួនមនុស្ស",
] as const;

const COLUMN_ALIASES: Record<keyof Omit<GuestInput, "tableId">, string[]> = {
  honorific: ["honorific", "គោរមងារ", "title"],
  fullName: ["full name", "ឈ្មោះពេញ", "ឈ្មោះ", "name"],
  side: ["side", "ខាង"],
  groupTag: ["group", "ក្រុម", "group tag"],
  phone: ["phone", "ទូរស័ព្ទ", "tel"],
  telegramHandle: ["telegram", "telegram handle"],
  maxPartySize: ["max party", "ចំនួនមនុស្ស", "party size", "max party size"],
};

const SIDE_ALIASES: Record<string, GuestInput["side"]> = {
  groom: "groom", "ខាងប្រុស": "groom", "កូនកំលោះ": "groom",
  bride: "bride", "ខាងស្រី": "bride", "កូនក្រមុំ": "bride",
  mutual: "mutual", "ទាំងពីរ": "mutual", both: "mutual",
};
const GROUP_ALIASES: Record<string, GuestInput["groupTag"]> = {
  family: "family", "គ្រួសារ": "family", "ញាតិ": "family",
  friends: "friends", friend: "friends", "មិត្តភក្តិ": "friends",
  colleagues: "colleagues", colleague: "colleagues", "សហការី": "colleagues",
  vip: "vip", "ភ្ញៀវកិត្តិយស": "vip",
};

/** Header cells like "Full Name / ឈ្មោះពេញ" match on any slash-separated part. */
function fieldForHeader(header: string): keyof typeof COLUMN_ALIASES | undefined {
  const parts = header.split("/").map((p) => p.trim().toLowerCase().normalize("NFC"));
  return (Object.keys(COLUMN_ALIASES) as (keyof typeof COLUMN_ALIASES)[]).find((f) =>
    COLUMN_ALIASES[f].some((a) => parts.includes(a.normalize("NFC"))),
  );
}

export interface GuestImportResult {
  valid: GuestInput[];
  errors: { row: number; message: string }[];
}

/**
 * Validate sheet rows (as produced by xlsx `sheet_to_json`). Row numbers in errors are
 * spreadsheet rows (header = row 1), so users can find them in Excel.
 */
export function parseGuestImportRows(rows: Record<string, unknown>[]): GuestImportResult {
  const result: GuestImportResult = { valid: [], errors: [] };
  rows.forEach((raw, i) => {
    const mapped: Record<string, string> = {};
    for (const [header, value] of Object.entries(raw)) {
      const field = fieldForHeader(header);
      if (field) mapped[field] = String(value ?? "").trim().normalize("NFC");
    }
    if (Object.values(mapped).every((v) => !v)) return; // skip blank rows

    const candidate = {
      honorific: normalizeHonorific(mapped.honorific),
      fullName: mapped.fullName ?? "",
      side: SIDE_ALIASES[(mapped.side ?? "mutual").toLowerCase()] ?? mapped.side,
      groupTag: GROUP_ALIASES[(mapped.groupTag ?? "friends").toLowerCase()] ?? mapped.groupTag,
      phone: mapped.phone || null,
      telegramHandle: mapped.telegramHandle ? mapped.telegramHandle.replace(/^@/, "") : null,
      maxPartySize: mapped.maxPartySize || 2,
    };
    const parsed = guestInputSchema.safeParse(candidate);
    if (parsed.success) result.valid.push(parsed.data);
    else {
      result.errors.push({
        row: i + 2,
        message: parsed.error.issues.map((iss) => `${iss.path.join(".")}: ${iss.message}`).join("; "),
      });
    }
  });
  return result;
}
