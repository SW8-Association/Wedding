/** Empty means an open-amount QR. Reject malformed values instead of rounding or dropping them. */
export function parseGiftAmount(raw: string, currency: "USD" | "KHR") {
  const value = raw.trim();
  if (!value) return undefined;
  const valid = currency === "USD" ? /^\d+(?:\.\d{1,2})?$/ : /^\d+$/;
  const n = Number(value);
  if (!valid.test(value) || n <= 0 || n > (currency === "USD" ? 1_000_000 : 4_000_000_000)) return null;
  return n;
}
