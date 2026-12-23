import { NextResponse } from "next/server";
import { db } from "@/db";
import { wishes } from "@/db/schema";
import { wishSchema } from "@/lib/validators/operations";
import { guestByToken, jsonError, publicPost } from "@/server/public-api";
import { getApprovedWishes, getViewableWedding } from "@/server/queries";

/** Approved wishes, newest first — polled by the live wall. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const wedding = await getViewableWedding(slug);
  if (!wedding) return jsonError("Not found", 404);
  return NextResponse.json({ wishes: await getApprovedWishes(wedding.id, 100) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = await publicPost(req, slug, wishSchema, { name: "wish", max: 5, windowMs: 60_000 });
  if ("error" in r) return r.error;
  const guest = await guestByToken(r.wedding.id, r.body.token);
  const [row] = await db
    .insert(wishes)
    .values({
      weddingId: r.wedding.id,
      guestId: guest?.id ?? null,
      authorName: r.body.authorName,
      message: r.body.message,
      approved: r.wedding.autoApproveWishes,
    })
    .returning();
  return NextResponse.json({
    approved: row.approved,
    wish: { id: row.id, authorName: row.authorName, message: row.message, createdAt: row.createdAt.toISOString() },
  });
}
