"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Monitor, RotateCcw, Smartphone } from "lucide-react";
import { InvitationRenderer } from "@/components/invitation/InvitationRenderer";
import { PreviewFrame } from "@/components/invitation/PreviewFrame";
import type { InvitationData, Locale, WishView } from "@/components/invitation/types";
import type { ActionResult } from "@/server/access";

/** Right-hand live preview shared by the customizer, content editor and media manager. */
export function LivePreview({ data, wishes = [], replayKey = "" }: { data: InvitationData; wishes?: WishView[]; replayKey?: string }) {
  const t = useTranslations("dash.editor");
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [locale, setLocale] = useState<Locale>("km");
  const [replay, setReplay] = useState(0);
  return (
    <div className="flex flex-col items-center gap-3 xl:sticky xl:top-20">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="inline-flex rounded-md border border-line bg-white p-0.5" role="group" aria-label={t("device")}>
          <button type="button" aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")} className={`min-h-11 min-w-11 rounded px-2 py-1 ${device === "mobile" ? "bg-ink text-white" : ""}`} aria-label={t("mobile")}><Smartphone className="h-4 w-4" /></button>
          <button type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")} className={`min-h-11 min-w-11 rounded px-2 py-1 ${device === "desktop" ? "bg-ink text-white" : ""}`} aria-label={t("desktop")}><Monitor className="h-4 w-4" /></button>
        </div>
        <div className="inline-flex rounded-md border border-line bg-white p-0.5 text-xs" role="group" aria-label={t("language")}>
          {(["km", "en"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={locale === l} onClick={() => setLocale(l)} className={`min-h-11 min-w-11 rounded px-2 py-1 ${locale === l ? "bg-ink text-white" : ""}`}>{l === "km" ? "ខ្មែរ" : "EN"}</button>
          ))}
        </div>
        <button type="button" onClick={() => setReplay((r) => r + 1)} className="btn-ghost min-h-11 px-2.5 py-1 text-xs"><RotateCcw className="h-3.5 w-3.5" />{t("replayGate")}</button>
      </div>
      <div style={device === "desktop" ? { zoom: 0.6 } : undefined}>
        <PreviewFrame device={device}>
          <InvitationRenderer key={`${replay}-${replayKey}`} data={data} locale={locale} wishes={wishes} preview onLocaleToggle={() => setLocale((l) => (l === "km" ? "en" : "km"))} />
        </PreviewFrame>
      </div>
    </div>
  );
}

/** Sticky save bar with dirty-state + result message. */
export function SaveBar({ dirty, pending, result, onSave }: { dirty: boolean; pending: boolean; result: ActionResult | null; onSave: () => void }) {
  const t = useTranslations("dash.editor");
  return (
    <div className="sticky bottom-0 z-20 -mx-1 flex items-center justify-between gap-3 border-t border-line bg-alabaster/95 px-1 py-3 backdrop-blur">
      <p className="text-xs" role="status">
        {result && !result.ok ? <span className="text-red-700">{result.error}</span> : result?.ok && !dirty ? <span className="text-emerald-700">{t("saved")}</span> : dirty ? <span className="text-amber-700">{t("unsaved")}</span> : null}
      </p>
      <button type="button" onClick={onSave} disabled={!dirty || pending} className="btn-gold">{pending ? t("saving") : t("save")}</button>
    </div>
  );
}

export function Panel({ title, children, actions }: { title: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className="card space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}
