import { getLocale, getTranslations } from "next-intl/server";
import { ExternalLink } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { WeddingNav } from "@/components/dashboard/ShellControls";
import { requireWedding } from "@/server/access";

export default async function WeddingLayout({ children, params }: { children: React.ReactNode; params: Promise<{ weddingId: string }> }) {
  const { weddingId } = await params;
  const { wedding } = await requireWedding(weddingId);
  const locale = (await getLocale()) as "km" | "en";
  const t = await getTranslations("dash");
  const c = wedding.content;
  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[200px_1fr]">
      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <div>
          <p className="truncate text-sm font-semibold">{c.groom.name[locale] || c.groom.name.km} &amp; {c.bride.name[locale] || c.bride.name.km}</p>
          <p className="text-xs text-muted">
            /{wedding.slug} · <span className={wedding.status === "published" ? "text-emerald-700" : "text-amber-700"}>{t(`status.${wedding.status}`)}</span>
          </p>
          <Link href={`/w/${wedding.slug}`} target="_blank" className="mt-1 inline-flex items-center gap-1 text-xs text-gold hover:underline">
            {t("viewInvitation")} <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
        <WeddingNav weddingId={wedding.id} />
      </aside>
      <main className="min-w-0">{children}</main>
    </div>
  );
}
