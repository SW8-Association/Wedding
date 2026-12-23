import { KHQR, CURRENCY, TAG } from "ts-khqr";
import QRCode from "qrcode";

export interface GenerateKhqrInput {
  accountID: string; // e.g. "sokha_chan@aba"
  merchantName: string; // Max 25 chars per EMVCo spec
  merchantCity?: string;
  currency: "USD" | "KHR";
  amount?: number; // omit or 0 for open-amount static KHQR
  purpose?: string;
}

/** Builds the EMVCo KHQR string (pure, sync). Throws with the library's message on invalid input. */
export function buildKhqrString(input: GenerateKhqrInput): { qrString: string; md5: string; expiresAt: number | null } {
  const hasAmount = !!input.amount && input.amount > 0;
  const expiresAt = Date.now() + 15 * 60 * 1000;
  const res = KHQR.generate({
    tag: TAG.INDIVIDUAL,
    accountID: input.accountID.trim(),
    merchantName: input.merchantName.slice(0, 25),
    merchantCity: (input.merchantCity || "Phnom Penh").slice(0, 15),
    currency: input.currency === "USD" ? CURRENCY.USD : CURRENCY.KHR,
    ...(hasAmount
      ? {
          // KHR has no minor unit
          amount: input.currency === "KHR" ? Math.round(input.amount!) : Math.round(input.amount! * 100) / 100,
          expirationTimestamp: expiresAt,
        }
      : {}),
    additionalData: { purposeOfTransaction: (input.purpose ?? "Wedding Gift").slice(0, 25) },
  });

  if (res.status.code !== 0 || !res.data?.qr) {
    throw new Error(res.status.message || "Failed to generate KHQR payload");
  }
  return { qrString: res.data.qr, md5: res.data.md5, expiresAt: hasAmount ? expiresAt : null };
}

export async function generateKhqrPayload(input: GenerateKhqrInput) {
  const { qrString, md5, expiresAt } = buildKhqrString(input);
  const qrDataUrl = await QRCode.toDataURL(qrString, {
    width: 320,
    margin: 4,
    color: { dark: "#1C1917", light: "#FFFFFF" },
  });
  return { qrString, md5, expiresAt, qrDataUrl };
}

/** Minimal EMVCo TLV reader (top level only) — used to verify payloads in tests and debugging. */
export function parseTlv(payload: string): Record<string, string> {
  const out: Record<string, string> = {};
  let i = 0;
  while (i + 4 <= payload.length) {
    const tag = payload.slice(i, i + 2);
    const len = Number(payload.slice(i + 2, i + 4));
    if (Number.isNaN(len)) break;
    out[tag] = payload.slice(i + 4, i + 4 + len);
    i += 4 + len;
  }
  return out;
}
