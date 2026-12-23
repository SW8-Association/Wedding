import { describe, expect, it } from "vitest";
import { KHQR } from "ts-khqr";
import { buildKhqrString, generateKhqrPayload, parseTlv } from "../khqr";

const base = { accountID: "sokha_chan@aba", merchantName: "Sokha Chan" };

describe("KHQR EMVCo payloads", () => {
  it("builds a static (open amount) USD KHQR with required EMVCo tags", () => {
    const { qrString } = buildKhqrString({ ...base, currency: "USD" });
    const tlv = parseTlv(qrString);
    expect(tlv["00"]).toBe("01"); // payload format indicator
    expect(tlv["01"]).toBe("11"); // static
    expect(tlv["53"]).toBe("840"); // USD
    expect(tlv["58"]).toBe("KH");
    expect(tlv["54"]).toBeUndefined(); // no amount
    expect(tlv["63"]).toMatch(/^[0-9A-F]{4}$/); // CRC16
    expect(KHQR.verify(qrString).isValid).toBe(true);
  });

  it("builds a dynamic KHR KHQR with integer amount", () => {
    const { qrString } = buildKhqrString({ ...base, currency: "KHR", amount: 100000.4 });
    const tlv = parseTlv(qrString);
    expect(tlv["01"]).toBe("12"); // dynamic
    expect(tlv["53"]).toBe("116"); // KHR
    expect(tlv["54"]).toBe("100000");
    expect(KHQR.verify(qrString).isValid).toBe(true);
  });

  it("builds a dynamic USD KHQR with cents", () => {
    const tlv = parseTlv(buildKhqrString({ ...base, currency: "USD", amount: 50.5 }).qrString);
    expect(tlv["54"]).toBe("50.50");
  });

  it("truncates long merchant names to the 25-char EMVCo limit", () => {
    const tlv = parseTlv(buildKhqrString({ ...base, merchantName: "A".repeat(40), currency: "USD" }).qrString);
    expect(tlv["59"]).toHaveLength(25);
  });

  it("throws a readable error for malformed Bakong IDs", () => {
    expect(() => buildKhqrString({ ...base, accountID: "not a bakong id", currency: "USD" })).toThrow(/invalid/i);
  });

  it("renders a PNG data URL", async () => {
    const { qrDataUrl } = await generateKhqrPayload({ ...base, currency: "USD" });
    expect(qrDataUrl.startsWith("data:image/png;base64,")).toBe(true);
  });
});
