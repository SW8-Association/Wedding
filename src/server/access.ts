import "server-only";
import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { z } from "zod";
import { db } from "@/db";
import { weddings } from "@/db/schema";
import { redirect } from "@/i18n/navigation";
import { getSession } from "@/lib/auth";

export async function requireUser() {
  const session = await getSession();
  if (!session) {
    redirect({ href: "/login", locale: await getLocale() });
    throw new Error("unreachable");
  }
  return session.user;
}

/** Every dashboard read/write goes through this: the wedding must belong to the signed-in host. */
export async function requireWedding(weddingId: string) {
  const user = await requireUser();
  if (!z.uuid().safeParse(weddingId).success) notFound();
  const [wedding] = await db.select().from(weddings).where(and(eq(weddings.id, weddingId), eq(weddings.ownerId, user.id))).limit(1);
  if (!wedding) notFound();
  return { user, wedding };
}

export type ActionResult = { ok: true } | { ok: false; error: string };
export const fail = (error: string): ActionResult => ({ ok: false, error });
