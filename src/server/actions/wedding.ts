"use server";

import { eq } from "drizzle-orm";
import { getLocale } from "next-intl/server";
import { db } from "@/db";
import { weddings, type KhqrAccountConfig, type SectionOrderItem, type ThemeConfig, type WeddingContent } from "@/db/schema";
import { redirect } from "@/i18n/navigation";
import { defaultSections, defaultWeddingContent } from "@/lib/khmer/ceremony-presets";
import { DEFAULT_THEME } from "@/lib/theme/presets";
import {
  contentSchema, createWeddingSchema, khqrAccountsSchema, sectionsSchema, themeSchema, weddingSettingsSchema, sampleDesignSchema,
} from "@/lib/validators/wedding";
import { fail, requireUser, requireWedding, type ActionResult } from "../access";

const isUniqueViolation = (e: unknown) => (e as { code?: string; cause?: { code?: string } })?.code === "23505" || (e as { cause?: { code?: string } })?.cause?.code === "23505";

export async function createWedding(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = createWeddingSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const d = parsed.data;
  const design = form.get("sampleDesign");
  let choices;
  if (typeof design === "string" && design) {
    try { choices = sampleDesignSchema.parse(JSON.parse(design)); }
    catch { return fail("invalid"); }
  }
  const content = defaultWeddingContent(d.weddingDate);
  content.groom.name = { km: d.groomKm, en: d.groomEn };
  content.bride.name = { km: d.brideKm, en: d.brideEn };
  content.groom.initial = { km: [...d.groomKm][0] ?? "", en: d.groomEn[0]?.toUpperCase() ?? "" };
  content.bride.initial = { km: [...d.brideKm][0] ?? "", en: d.brideEn[0]?.toUpperCase() ?? "" };
  let id: string;
  try {
    [{ id }] = await db.insert(weddings).values({
      ownerId: user.id, slug: d.slug, weddingDate: d.weddingDate, themeConfig: choices?.theme ?? DEFAULT_THEME,
      sectionsConfig: choices?.sections ?? defaultSections(), content,
    }).returning({ id: weddings.id });
  } catch (e) {
    if (isUniqueViolation(e)) return fail("slug_taken");
    throw e;
  }
  redirect({ href: `/dashboard/${id}/customize`, locale: await getLocale() });
  return { ok: true };
}

export async function saveDesign(weddingId: string, theme: ThemeConfig, sections: SectionOrderItem[]): Promise<ActionResult> {
  await requireWedding(weddingId);
  const t = themeSchema.safeParse(theme);
  const s = sectionsSchema.safeParse(sections);
  if (!t.success || !s.success) return fail("invalid");
  await db.update(weddings).set({ themeConfig: t.data, sectionsConfig: s.data }).where(eq(weddings.id, weddingId));
  return { ok: true };
}

export async function saveContent(weddingId: string, content: WeddingContent, khqrAccounts?: KhqrAccountConfig[]): Promise<ActionResult> {
  await requireWedding(weddingId);
  const c = contentSchema.safeParse(content);
  if (!c.success) return fail(`${c.error.issues[0].path.join(".")}: ${c.error.issues[0].message}`);
  const k = khqrAccounts ? khqrAccountsSchema.safeParse(khqrAccounts) : null;
  if (k && !k.success) return fail(`khqr.${k.error.issues[0].path.join(".")}: ${k.error.issues[0].message}`);
  await db.update(weddings).set({ content: c.data, ...(k ? { khqrAccounts: k.data } : {}) }).where(eq(weddings.id, weddingId));
  return { ok: true };
}

export async function saveSettings(weddingId: string, settings: unknown): Promise<ActionResult> {
  await requireWedding(weddingId);
  const parsed = weddingSettingsSchema.safeParse(settings);
  if (!parsed.success) return fail(`${parsed.error.issues[0].path.join(".")}: ${parsed.error.issues[0].message}`);
  try {
    await db.update(weddings).set(parsed.data).where(eq(weddings.id, weddingId));
  } catch (e) {
    if (isUniqueViolation(e)) return fail("slug_taken");
    throw e;
  }
  return { ok: true };
}

const mediaSchema = contentSchema.pick({ gallery: true, heroPhotoUrl: true, heroPosition: true, videoUrl: true }).extend({
  musicUrl: weddingSettingsSchema.shape.musicUrl,
  musicTitle: weddingSettingsSchema.shape.musicTitle,
});

export async function saveMedia(weddingId: string, media: unknown): Promise<ActionResult> {
  const { wedding } = await requireWedding(weddingId);
  const parsed = mediaSchema.safeParse(media);
  if (!parsed.success) return fail(`${parsed.error.issues[0].path.join(".")}: ${parsed.error.issues[0].message}`);
  const { musicUrl, musicTitle, ...content } = parsed.data;
  await db.update(weddings).set({ content: { ...wedding.content, ...content }, musicUrl, musicTitle }).where(eq(weddings.id, weddingId));
  return { ok: true };
}

const MAPS_HOSTS = new Set(["maps.app.goo.gl", "goo.gl", "maps.google.com", "www.google.com", "google.com"]);

/** Expand a shared Google Maps short link to its full URL (allow-listed hosts only — no open SSRF). */
export async function resolveMapsLink(url: string): Promise<{ url: string } | { error: string }> {
  await requireUser();
  let current: URL;
  try { current = new URL(url); } catch { return { error: "invalid_url" }; }
  for (let hop = 0; hop < 4; hop++) {
    if (current.protocol !== "https:" || !MAPS_HOSTS.has(current.hostname)) return { error: "unsupported_host" };
    if (current.hostname !== "maps.app.goo.gl" && current.hostname !== "goo.gl") return { url: current.toString() };
    const res = await fetch(current, { redirect: "manual", signal: AbortSignal.timeout(5000) }).catch(() => null);
    const loc = res?.headers.get("location");
    if (!loc) return { error: "unresolvable" };
    current = new URL(loc, current);
  }
  return { url: current.toString() };
}
