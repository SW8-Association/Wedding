import "server-only";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import type { z } from "zod";
import { db } from "@/db";
import { guests } from "@/db/schema";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getViewableWedding } from "./queries";

export const jsonError = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Shared prologue for guest-facing POST endpoints: rate limit → wedding lookup → body validation. */
export async function publicPost<S extends z.ZodType>(
  req: Request,
  slug: string,
  schema: S,
  limit: { name: string; max: number; windowMs: number },
) {
  if (!rateLimit(`${limit.name}:${clientIp(req)}`, limit.max, limit.windowMs)) {
    return { error: jsonError("Too many requests", 429) } as const;
  }
  const wedding = await getViewableWedding(slug);
  if (!wedding) return { error: jsonError("Not found", 404) } as const;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return { error: jsonError(parsed.error.issues[0]?.message ?? "Invalid input", 400) } as const;
  return { wedding, body: parsed.data as z.infer<S> } as const;
}

export async function guestByToken(weddingId: string, token: string | null | undefined) {
  if (!token) return null;
  const [g] = await db.select().from(guests).where(and(eq(guests.weddingId, weddingId), eq(guests.inviteToken, token))).limit(1);
  return g ?? null;
}
