"use client";

import { useLocale, useTranslations } from "next-intl";
import { LogOut } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";

export function LocaleSwitch() {
  const locale = useLocale();
  const pathname = usePathname();
  return (
    <Link href={pathname} locale={locale === "km" ? "en" : "km"} className="btn-ghost px-2.5 py-1.5 text-xs">
      {locale === "km" ? "English" : "ខ្មែរ"}
    </Link>
  );
}

export function SignOutButton() {
  const t = useTranslations("auth");
  const router = useRouter();
  return (
    <button
      type="button"
      className="btn-ghost px-2.5 py-1.5 text-xs"
      onClick={async () => {
        await authClient.signOut();
        router.push("/login");
        router.refresh();
      }}
    >
      <LogOut className="h-3.5 w-3.5" /> {t("signOut")}
    </button>
  );
}

const NAV = ["overview", "customize", "content", "gallery", "guests", "tables", "checkin", "ledger", "wishes"] as const;

export function WeddingNav({ weddingId }: { weddingId: string }) {
  const t = useTranslations("dash.nav");
  const pathname = usePathname();
  return (
    <nav aria-label={t("label")} className="-mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
      {NAV.map((key) => {
        const href = key === "overview" ? `/dashboard/${weddingId}` : `/dashboard/${weddingId}/${key}`;
        const active = pathname === href;
        return (
          <Link
            key={key}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-md px-3 py-2 text-sm whitespace-nowrap transition ${active ? "bg-ink text-alabaster" : "text-ink hover:bg-gold-soft/60"}`}
          >
            {t(key)}
          </Link>
        );
      })}
    </nav>
  );
}
