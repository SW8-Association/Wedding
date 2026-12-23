import { setRequestLocale } from "next-intl/server";
import { Home } from "@/components/landing/Home";
import type { Locale } from "@/components/invitation/types";

export default async function LandingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Home locale={locale} />;
}
