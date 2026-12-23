import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("meta");
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 block text-center">
          <span className="block font-[family-name:var(--font-moul)] text-2xl leading-[2] text-gold">{t("brandKm")}</span>
          <span className="block text-xs tracking-[0.3em] text-muted uppercase">{t("brand")}</span>
        </Link>
        <div className="card">{children}</div>
      </div>
    </main>
  );
}
