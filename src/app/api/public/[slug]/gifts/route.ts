import { NextResponse } from "next/server";
import { db } from "@/db";
import { giftsLedger } from "@/db/schema";
import { publicGiftSchema } from "@/lib/validators/operations";
import { guestByToken, publicPost } from "@/server/public-api";

/** Guest "Notify the couple" — lands in the Chong Dai ledger tagged recordedBy=guest for host reconciliation. */
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = await publicPost(req, slug, publicGiftSchema, { name: "gift", max: 5, windowMs: 60_000 });
  if ("error" in r) return r.error;
  const { wedding, body } = r;
  const guest = await guestByToken(wedding.id, body.token);
  await db.insert(giftsLedger).values({
    weddingId: wedding.id,
    guestId: guest?.id ?? null,
    giverName: body.giverName,
    amountUsd: body.currency === "USD" ? body.amount.toFixed(2) : "0.00",
    amountKhr: body.currency === "KHR" ? Math.round(body.amount) : 0,
    method: body.method,
    note: body.note || null,
    recordedBy: "guest",
  });
  return NextResponse.json({ ok: true });
}
