"use server";

import { and, eq } from "drizzle-orm";
import { customAlphabet } from "nanoid";
import * as XLSX from "xlsx";
import { db } from "@/db";
import { banquetTables, guests } from "@/db/schema";
import { guestInputSchema, parseGuestImportRows, type GuestImportResult } from "@/lib/validators/guest";
import { fail, requireWedding, type ActionResult } from "../access";

// Short, unambiguous ?g= tokens (lowercase for easy reading aloud / typing).
const newToken = customAlphabet("23456789abcdefghjkmnpqrstuvwxyz", 8);

/** A table id coming from the client must belong to the same wedding. */
async function checkTable(weddingId: string, tableId: string | null | undefined) {
  if (!tableId) return true;
  const [t] = await db.select({ id: banquetTables.id }).from(banquetTables).where(and(eq(banquetTables.id, tableId), eq(banquetTables.weddingId, weddingId)));
  return !!t;
}

export async function upsertGuest(weddingId: string, guestId: string | null, input: unknown): Promise<ActionResult> {
  await requireWedding(weddingId);
  const parsed = guestInputSchema.safeParse(input);
  if (!parsed.success) return fail(`${parsed.error.issues[0].path.join(".")}: ${parsed.error.issues[0].message}`);
  if (!(await checkTable(weddingId, parsed.data.tableId))) return fail("invalid table");
  const values = { ...parsed.data, phone: parsed.data.phone || null, telegramHandle: parsed.data.telegramHandle?.replace(/^@/, "") || null, tableId: parsed.data.tableId || null };
  if (guestId) {
    await db.update(guests).set(values).where(and(eq(guests.id, guestId), eq(guests.weddingId, weddingId)));
  } else {
    await db.insert(guests).values({ ...values, weddingId, inviteToken: newToken() });
  }
  return { ok: true };
}

export async function deleteGuest(weddingId: string, guestId: string): Promise<ActionResult> {
  await requireWedding(weddingId);
  await db.delete(guests).where(and(eq(guests.id, guestId), eq(guests.weddingId, weddingId)));
  return { ok: true };
}

const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
const MAX_IMPORT_ROWS = 2000;

export async function importGuests(weddingId: string, form: FormData): Promise<GuestImportResult & { imported: number; error?: string }> {
  await requireWedding(weddingId);
  const file = form.get("file");
  const empty = { valid: [], errors: [], imported: 0 };
  if (!(file instanceof File)) return { ...empty, error: "No file" };
  if (file.size > MAX_IMPORT_BYTES) return { ...empty, error: "File too large (max 5MB)" };

  let rows: Record<string, unknown>[];
  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    // CSV must be decoded as UTF-8 text first, otherwise Khmer is read as Latin-1 mojibake.
    const wb = /\.csv$/i.test(file.name)
      ? XLSX.read(bytes.toString("utf8").replace(/^﻿/, ""), { type: "string" })
      : XLSX.read(bytes, { type: "buffer" });
    rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });
  } catch {
    return { ...empty, error: "Could not read the spreadsheet" };
  }
  if (rows.length > MAX_IMPORT_ROWS) return { ...empty, error: `Too many rows (max ${MAX_IMPORT_ROWS})` };

  const result = parseGuestImportRows(rows);
  if (result.valid.length) {
    await db.insert(guests).values(result.valid.map((g) => ({ ...g, tableId: null, weddingId, inviteToken: newToken() })));
  }
  return { ...result, imported: result.valid.length };
}
