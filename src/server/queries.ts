import "server-only";
import { hasReceptionPass } from "@/lib/rsvp-pass";
import { DEMO_SLUG, resolveDemoPhotos } from "@/lib/demo-content";
import { cache } from "react";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { guests, rsvps, weddings, wishes, type Wedding } from "@/db/schema";
import { getSession } from "@/lib/auth";
import type { InvitationData, InvitationGuest, WishView } from "@/components/invitation/types";

export const getWeddingBySlug = cache(async (slug: string) => {
  const [w] = await db.select().from(weddings).where(eq(weddings.slug, slug)).limit(1);
  return w ?? null;
});

/** Published weddings are public; drafts/archived are only visible to their owner (for previewing). */
export const getViewableWedding = cache(async (slug: string) => {
  const w = await getWeddingBySlug(slug);
  if (!w) return null;
  if (w.status === "published") return w;
  const session = await getSession();
  return session?.user.id === w.ownerId ? w : null;
});

export function toInvitationData(w: Wedding, includeOtherAccounts = false): InvitationData {
  return {
    slug: w.slug,
    weddingDate: w.weddingDate,
    theme: w.themeConfig,
    sections: w.sectionsConfig,
    content: w.slug === DEMO_SLUG ? resolveDemoPhotos(w.content) : w.content,
    khqrAccounts: includeOtherAccounts ? w.khqrAccounts : w.khqrAccounts.slice(0, 1),
    musicUrl: w.musicUrl,
    musicTitle: w.musicTitle,
  };
}

export const getInvitationGuest = cache(async (weddingId: string, token: string | undefined): Promise<InvitationGuest | null> => {
  if (!token || token.length > 40) return null;
  const [row] = await db
    .select({ g: guests, r: rsvps })
    .from(guests)
    .leftJoin(rsvps, eq(rsvps.guestId, guests.id))
    .where(and(eq(guests.weddingId, weddingId), eq(guests.inviteToken, token)))
    .limit(1);
  if (!row) return null;
  const { g, r } = row;
  return {
    token: g.inviteToken,
    honorific: g.honorific,
    fullName: g.fullName,
    maxPartySize: g.maxPartySize,
    rsvp: r ? { attendance: r.attendance, partySize: r.partySize, sessionChoice: r.sessionChoice, dietaryNote: r.dietaryNote, qrPassCode: hasReceptionPass(r) ? r.qrPassCode : null } : null,
  };
});

export async function getApprovedWishes(weddingId: string, limit = 60): Promise<WishView[]> {
  const rows = await db
    .select({ id: wishes.id, authorName: wishes.authorName, message: wishes.message, createdAt: wishes.createdAt })
    .from(wishes)
    .where(and(eq(wishes.weddingId, weddingId), eq(wishes.approved, true)))
    .orderBy(desc(wishes.createdAt))
    .limit(limit);
  return rows.map((w) => ({ ...w, createdAt: w.createdAt.toISOString() }));
}
