import { getTranslations } from "next-intl/server";
import { SettingsForm } from "@/components/dashboard/SettingsForm";
import { requireWedding } from "@/server/access";
import { getWeddingStats } from "@/server/stats";

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      {sub && <p className="text-xs text-muted">{sub}</p>}
    </div>
  );
}

export default async function OverviewPage({ params }: { params: Promise<{ weddingId: string }> }) {
  const { weddingId } = await params;
  const { wedding } = await requireWedding(weddingId);
  const t = await getTranslations("dash.overview");
  const s = await getWeddingStats(wedding.id);
  const fmt = (n: number) => n.toLocaleString("en-US");
  const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

  // Bar list (one hue): response breakdown, values printed beside each bar so color is never the only cue.
  const rows = [
    { key: "attending", n: s.attending.n, people: s.attending.people },
    { key: "maybe", n: s.maybe.n, people: s.maybe.people },
    { key: "declined", n: s.declined.n },
    { key: "noResponse", n: s.noResponse },
  ] as const;
  const max = Math.max(1, ...rows.map((r) => r.n));

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Tile label={t("guests")} value={fmt(s.guests)} sub={t("seats", { n: fmt(s.invitedSeats) })} />
        <Tile label={t("opened")} value={fmt(s.opened)} sub={`${pct(s.opened, s.guests)}%`} />
        <Tile label={t("headcount")} value={fmt(s.attending.people)} sub={t("attendingRsvps", { n: fmt(s.attending.n) })} />
        <Tile label={t("checkedIn")} value={fmt(s.checkedIn)} />
        <Tile label={t("giftsUsd")} value={`$${s.gifts.usd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} sub={t("giftCount", { n: fmt(s.gifts.n) })} />
        <Tile label={t("giftsKhr")} value={`៛${fmt(s.gifts.khr)}`} />
        <Tile label={t("wishes")} value={fmt(s.wishes.n)} sub={s.wishes.pending ? t("pending", { n: fmt(s.wishes.pending) }) : undefined} />
      </div>

      <section className="card" aria-labelledby="rsvp-breakdown">
        <h2 id="rsvp-breakdown" className="mb-4 text-sm font-semibold">{t("rsvpBreakdown")}</h2>
        <table className="w-full text-sm">
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <th scope="row" className="w-32 py-1.5 pr-3 text-left font-normal text-muted">{t(r.key)}</th>
                <td className="py-1.5">
                  <div className="h-3 rounded-r bg-gold" style={{ width: `${(r.n / max) * 100}%`, minWidth: r.n ? 4 : 0 }} aria-hidden />
                </td>
                <td className="w-28 py-1.5 pl-3 text-right tabular-nums">
                  {fmt(r.n)}{"people" in r && r.people ? <span className="text-muted"> · {t("people", { n: fmt(r.people) })}</span> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <SettingsForm
        weddingId={wedding.id}
        initial={{
          slug: wedding.slug, weddingDate: wedding.weddingDate, status: wedding.status, primaryLocale: wedding.primaryLocale,
          musicUrl: wedding.musicUrl, musicTitle: wedding.musicTitle, autoApproveWishes: wedding.autoApproveWishes,
        }}
      />
    </div>
  );
}
