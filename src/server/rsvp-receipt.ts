import { createHmac, timingSafeEqual } from "node:crypto";

export function signReceipt(weddingId: string, id: string, secret: string): string {
  const signature = createHmac("sha256", secret)
    .update(`anonymous-rsvp-edit:v1:${weddingId}:${id}`).digest("base64url");
  return `${id}.${signature}`;
}

/** Only a response originally submitted without an invitation token may use a receipt. */
export function verifyReceipt(weddingId: string, receipt: string, secret: string) {
  const id = receipt.split(".")[0];
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id)) return null;
  const expected = Buffer.from(signReceipt(weddingId, id, secret));
  const value = Buffer.from(receipt);
  return expected.length === value.length && timingSafeEqual(expected, value) ? id : null;
}
