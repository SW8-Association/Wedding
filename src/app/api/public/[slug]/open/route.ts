import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { guests } from "@/db/schema";
import { publicPost } from "@/server/public-api";

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = await publicPost(req, slug, z.object({ token: z.string().min(1).max(40) }), { name: "open", max: 30, windowMs: 60_000 });
  if ("error" in r) return r.error;
  await db
    .update(guests)
    .set({ openCount: sql`${guests.openCount} + 1`, openedAt: sql`coalesce(${guests.openedAt}, now())` })
    .where(and(eq(guests.weddingId, r.wedding.id), eq(guests.inviteToken, r.body.token)));
  return NextResponse.json({ ok: true });
}
