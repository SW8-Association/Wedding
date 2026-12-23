import { desc, eq } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { CalendarDays } from "lucide-react";
import { db } from "@/db";
import { weddings } from "@/db/schema";
import { Link } from "@/i18n/navigation";
import { CreateWeddingForm } from "@/components/dashboard/CreateWeddingForm";
import { formatSolarDate } from "@/lib/khmer/lunar-date";
import { requireUser } from "@/server/access";
import { canPublishHomepage } from "@/server/homepage";

export default async function WeddingsPage() {
  const user = await requireUser();
  const locale = (await getLocale()) as "km" | "en";
  const t = await getTranslations("dash");
  const list = await db.select().from(weddings).where(eq(weddings.ownerId, user.id)).orderBy(desc(weddings.createdAt));

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{t("weddings.title")}</h1>
        {(process.env.NODE_ENV === "development" || await canPublishHomepage()) &&
          <Link href="/homepage-editor" className="btn-ghost min-h-11">{locale === "km" ? "កែទំព័រដើម" : "Edit homepage"}</Link>}
      </div>
      {list.length === 0 ? (
        <p className="text-muted">{t("weddings.empty")}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {list.map((w) => (
            <li key={w.id}>
              <Link href={`/dashboard/${w.id}`} className="card block transition hover:border-gold">
                <p className="text-lg font-semibold">{w.content.groom.name[locale] || w.content.groom.name.km} &amp; {w.content.bride.name[locale] || w.content.bride.name.km}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><CalendarDays className="h-4 w-4" />{formatSolarDate(w.weddingDate, locale)}</p>
                <p className="mt-2 text-xs text-muted">/{w.slug} · {t(`status.${w.status}`)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <CreateWeddingForm />
    </main>
  );
}
