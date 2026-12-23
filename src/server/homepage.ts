import "server-only";
import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { db } from "@/db";
import { homepage } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { homepageSchema, type Homepage } from "@/lib/homepage";
import { DEMO_PHOTOS } from "@/lib/demo-content";
import type { Locale } from "@/components/invitation/types";

export async function canPublishHomepage() {
  const owner = process.env.SITE_OWNER_USER_ID?.trim();
  if (!owner) return false;
  const session = await getSession();
  return session?.user.id === owner && session.user.email.toLowerCase() !== "host@example.com";
}

export async function readHomepage(locale: Locale) {
  const t = await getTranslations("landing");
  const m = await getTranslations("meta");
  const defaults: Homepage = {
    brand: m("brandKm"), eyebrow: t("eyebrow"), headline: t("headline"), sub: t("sub"),
    start: t("ctaStart"), demo: t("ctaDemo"), photo: DEMO_PHOTOS[0], photoY: 43,
    accent: "#681B29", paper: "#FBF6EB", layout: "right", animated: true, preset: "royal-khmer-gold",
    features: (["f1","f2","f3","f4","f5","f6"] as const).map((key,id) => ({
      id, title:t(`${key}Title`), body:t(`${key}Body`), visible:true,
    })),
  };
  const [record] = await db.select().from(homepage).where(eq(homepage.locale,locale)).limit(1);
  const saved = homepageSchema.safeParse(record?.settings);
  return { defaults, initial: saved.success ? saved.data : defaults };
}
