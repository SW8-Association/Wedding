import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { GUEST_IMPORT_HEADERS, parseGuestImportRows } from "../guest";

function roundTripThroughXlsx(rows: unknown[][]): Record<string, unknown>[] {
  const ws = XLSX.utils.aoa_to_sheet([[...GUEST_IMPORT_HEADERS], ...rows]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Guests");
  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  const read = XLSX.read(buf, { type: "buffer" });
  return XLSX.utils.sheet_to_json(read.Sheets[read.SheetNames[0]], { defval: "" });
}

describe("parseGuestImportRows", () => {
  it("parses an Excel sheet and preserves Khmer UTF-8 honorifics & names", () => {
    const rows = roundTripThroughXlsx([
      ["ឯកឧត្តម", "សុខ វិបុល", "ខាងប្រុស", "vip", "012345678", "@sokvibol", 2],
      ["Mrs.", "Chan Dara", "bride", "គ្រួសារ", "", "", "3"],
    ]);
    const { valid, errors } = parseGuestImportRows(rows);
    expect(errors).toEqual([]);
    expect(valid).toHaveLength(2);
    expect(valid[0]).toMatchObject({ honorific: "ឯកឧត្តម", fullName: "សុខ វិបុល", side: "groom", groupTag: "vip", telegramHandle: "sokvibol", maxPartySize: 2 });
    expect(valid[1]).toMatchObject({ honorific: "លោកស្រី", fullName: "Chan Dara", side: "bride", groupTag: "family", phone: null, maxPartySize: 3 });
  });

  it("accepts plain English or Khmer-only headers and defaults missing fields", () => {
    const { valid } = parseGuestImportRows([{ "ឈ្មោះ": "កញ្ញា ស្រីនិច" }, { Name: "Bona" }]);
    expect(valid.map((g) => [g.fullName, g.honorific, g.side, g.groupTag, g.maxPartySize])).toEqual([
      ["កញ្ញា ស្រីនិច", "លោក/លោកស្រី", "mutual", "friends", 2],
      ["Bona", "លោក/លោកស្រី", "mutual", "friends", 2],
    ]);
  });

  it("reports invalid rows with spreadsheet row numbers and skips blank rows", () => {
    const rows = roundTripThroughXlsx([
      ["លោក", "", "groom", "friends", "", "", 2], // missing name -> row 2
      ["", "", "", "", "", "", ""], // blank -> skipped
      ["លោក", "Visal", "nowhere", "friends", "", "", 2], // bad side -> row 4
      ["លោក", "Rith", "groom", "friends", "", "", 99], // party too large -> row 5
      ["លោក", "Ok Person", "groom", "friends", "", "", 1],
    ]);
    const { valid, errors } = parseGuestImportRows(rows);
    expect(valid.map((g) => g.fullName)).toEqual(["Ok Person"]);
    expect(errors.map((e) => e.row)).toEqual([2, 4, 5]);
    expect(errors[0].message).toMatch(/fullName/);
  });
});
