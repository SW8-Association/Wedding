"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { saveSettings } from "@/server/actions/wedding";
import type { ActionResult } from "@/server/access";

type Settings = {
  slug: string; weddingDate: string; status: "draft" | "published" | "archived"; primaryLocale: "km" | "en";
  musicUrl: string | null; musicTitle: string | null; autoApproveWishes: boolean;
};

export function SettingsForm({ weddingId, initial }: { weddingId: string; initial: Settings }) {
  const t = useTranslations("dash.settings");
  const router = useRouter();
  const [s, setS] = useState(initial);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="card grid gap-3 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveSettings(weddingId, s);
          setResult(r);
          if (r.ok) router.refresh();
        });
      }}
    >
      <h2 className="text-sm font-semibold sm:col-span-2">{t("title")}</h2>
      <div>
        <label className="label" htmlFor="st-status">{t("status")}</label>
        <select id="st-status" className="input" value={s.status} onChange={(e) => setS({ ...s, status: e.target.value as Settings["status"] })}>
          <option value="draft">{t("draft")}</option>
          <option value="published">{t("published")}</option>
          <option value="archived">{t("archived")}</option>
        </select>
      </div>
      <div>
        <label className="label" htmlFor="st-slug">{t("slug")}</label>
        <input id="st-slug" className="input" value={s.slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" onChange={(e) => setS({ ...s, slug: e.target.value.toLowerCase() })} />
      </div>
      <div>
        <label className="label" htmlFor="st-date">{t("date")}</label>
        <input id="st-date" type="date" className="input" value={s.weddingDate} onChange={(e) => setS({ ...s, weddingDate: e.target.value })} />
      </div>
      <div>
        <label className="label" htmlFor="st-locale">{t("primaryLocale")}</label>
        <select id="st-locale" className="input" value={s.primaryLocale} onChange={(e) => setS({ ...s, primaryLocale: e.target.value as "km" | "en" })}>
          <option value="km">ខ្មែរ</option>
          <option value="en">English</option>
        </select>
      </div>
      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" className="h-4 w-4 accent-gold" checked={s.autoApproveWishes} onChange={(e) => setS({ ...s, autoApproveWishes: e.target.checked })} />
        {t("autoApprove")}
      </label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className="btn-primary">{pending ? "…" : t("save")}</button>
        {result && <p role="status" className={`text-xs ${result.ok ? "text-emerald-700" : "text-red-700"}`}>{result.ok ? t("saved") : result.error === "slug_taken" ? t("slugTaken") : result.error}</p>}
      </div>
    </form>
  );
}
