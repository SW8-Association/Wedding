import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Home } from "@/components/landing/Home";
import type { Locale } from "@/components/invitation/types";
import { canPublishHomepage } from "@/server/homepage";

export default async function HomepageEditor({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const allowed = await canPublishHomepage();
  if (!allowed && process.env.NODE_ENV !== "development") notFound();
  return <Home locale={locale} editor={allowed ? "publish" : "preview"} />;
}
