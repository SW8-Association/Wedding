"use server";

import { db } from "@/db";
import { homepage } from "@/db/schema";
import { homepageSchema, type Homepage } from "@/lib/homepage";
import { canPublishHomepage } from "../homepage";

export async function publishHomepage(locale: "km" | "en", input: Homepage) {
  if (!(await canPublishHomepage()) || (locale !== "km" && locale !== "en")) return false;
  const parsed = homepageSchema.safeParse(input);
  if (!parsed.success) return false;
  const settings = parsed.data;
  await db.insert(homepage).values({ locale, settings })
    .onConflictDoUpdate({ target: homepage.locale, set: { settings } });
  return true;
}
