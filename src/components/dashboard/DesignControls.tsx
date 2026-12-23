"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import {
  ENTRANCE_STYLES, KBACH_STYLES, KHMER_BODY_FONTS, KHMER_DISPLAY_FONTS, LATIN_DISPLAY_FONTS, PARTICLE_EFFECTS,
  type SectionOrderItem, type ThemeConfig,
} from "@/db/schema";
import { THEME_PRESETS } from "@/lib/theme/presets";

const COLOR_KEYS = ["bg", "paper", "ink", "muted", "gold", "goldLight", "accent", "btnBg", "btnInk"] as const;

function Choice<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: (v: T) => string }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup">
      {options.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={value === o} onClick={() => onChange(o)}
          className={`min-h-11 rounded-md border px-2.5 py-1.5 text-xs transition ${value === o ? "border-gold bg-gold-soft text-ink" : "border-line bg-white hover:border-gold/60"}`}>
          {label(o)}
        </button>
      ))}
    </div>
  );
}


function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <details className="design-panel rounded-lg border border-line bg-white px-4">
    <summary className="min-h-12 cursor-pointer py-3 font-medium">{title}</summary>
    <div className="space-y-3 pb-4">{children}</div>
  </details>;
}

export function DesignControls({ theme, sections, setTheme, setSections, showPresets = true }: {
  theme: ThemeConfig;
  sections: SectionOrderItem[];
  setTheme: Dispatch<SetStateAction<ThemeConfig>>;
  setSections: Dispatch<SetStateAction<SectionOrderItem[]>>;
  showPresets?: boolean;
}) {
  const t = useTranslations("dash.customize");
  const locale = useLocale() as "km" | "en";
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const patch = (p: Partial<ThemeConfig>) => setTheme((th) => ({ ...th, ...p }));
  const move = (from: number, to: number) => setSections((s) => {
    if (to < 0 || to >= s.length || from === to) return s;
    const next = [...s];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    return next;
  });


  return (
    <div className="space-y-2">
        {showPresets && <Panel title={t("presets")}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {Object.entries(THEME_PRESETS).map(([id, p]) => (
              <button key={id} type="button" aria-pressed={theme.presetId === id}
                onClick={() => setTheme({ ...p.theme, useKhmerNumerals: theme.useKhmerNumerals })}
                className={`rounded-lg border p-2 text-left transition ${theme.presetId === id ? "border-gold ring-2 ring-gold/25" : "border-line hover:border-gold/60"}`}>
                <span className="flex h-8 overflow-hidden rounded">
                  {[p.theme.colors.bg, p.theme.colors.paper, p.theme.colors.gold, p.theme.colors.accent].map((c, i) => <span key={i} className="flex-1" style={{ background: c }} />)}
                </span>
                <span className="mt-1.5 block text-xs font-medium">{p.name[locale]}</span>
              </button>
            ))}
          </div>
        </Panel>}

        <Panel title={t("colors")}>
          <div className="grid grid-cols-2 gap-3">
            {COLOR_KEYS.map((k) => (
              <label key={k} className="flex items-center gap-2 text-xs">
                <input type="color" value={theme.colors[k]} onChange={(e) => patch({ colors: { ...theme.colors, [k]: e.target.value.toUpperCase() } })} className="h-8 w-8 cursor-pointer rounded border border-line" />
                {t(`color.${k}`)}
              </label>
            ))}
          </div>
        </Panel>

        <Panel title={t("typography")}>
          <div className="grid gap-3">
            {([
              ["khmerDisplay", KHMER_DISPLAY_FONTS],
              ["khmerBody", KHMER_BODY_FONTS],
              ["latinDisplay", LATIN_DISPLAY_FONTS],
            ] as const).map(([key, opts]) => (
              <div key={key}>
                <label className="label" htmlFor={`font-${key}`}>{t(`font.${key}`)}</label>
                <select id={`font-${key}`} className="input" value={theme.fonts[key]} onChange={(e) => patch({ fonts: { ...theme.fonts, [key]: e.target.value } })}>
                  {opts.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title={t("motion")}>
          <p className="label">{t("entrance")}</p>
          <Choice options={ENTRANCE_STYLES} value={theme.entranceStyle} onChange={(v) => patch({ entranceStyle: v })} label={(v) => t(`entranceOpt.${v}`)} />
          <p className="label pt-2">{t("particles")}</p>
          <Choice options={PARTICLE_EFFECTS} value={theme.particleEffect} onChange={(v) => patch({ particleEffect: v })} label={(v) => t(`particleOpt.${v}`)} />
          <p className="label pt-2">{t("effects.flight")}</p>
          <Choice options={["pair", "solo", "none"] as const} value={theme.birdFlight ?? (theme.particleEffect === "none" ? "none" : "pair")} onChange={v => patch({birdFlight:v})} label={v => t(`effects.${v}`)} />
          <p className="label pt-2">{t("effects.pace")}</p>
          <Choice options={["gentle", "brisk"] as const} value={theme.flightSpeed ?? "gentle"} onChange={v => patch({flightSpeed:v})} label={v => t(`effects.${v}`)} />
          <p className="label pt-2">{t("effects.density")}</p>
          <Choice options={["light", "full"] as const} value={theme.flowerDensity ?? "full"} onChange={v => patch({flowerDensity:v})} label={v => t(`effects.${v}`)} />
          <p className="label pt-2">{t("effects.frame")}</p>
          <Choice options={["lotus", "plain"] as const} value={theme.qrFrame ?? "lotus"} onChange={v => patch({qrFrame:v})} label={v => t(`effects.${v}`)} />
          <p className="label pt-2">{t("kbach")}</p>
          <Choice options={KBACH_STYLES} value={theme.kbachStyle} onChange={(v) => patch({ kbachStyle: v })} label={(v) => t(`kbachOpt.${v}`)} />
          <label className="flex items-center gap-2 pt-2 text-sm">
            <input type="checkbox" checked={theme.useKhmerNumerals} onChange={(e) => patch({ useKhmerNumerals: e.target.checked })} className="h-4 w-4 accent-gold" />
            {t("khmerNumerals")}
          </label>
        </Panel>

        <Panel title={t("sections")}>
          <p className="text-xs text-muted">{t("sectionsHint")}</p>
          <ol className="space-y-1.5">
            {sections.map((s, i) => (
              <li
                key={s.id}
                draggable
                onDragStart={() => setDragIndex(i)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => { if (dragIndex !== null) move(dragIndex, i); setDragIndex(null); }}
                className={`flex items-center gap-2 rounded-md border bg-white px-2 py-1.5 text-sm ${dragIndex === i ? "border-gold opacity-60" : "border-line"}`}
              >
                <GripVertical className="h-4 w-4 cursor-grab text-muted" aria-hidden />
                <label className="flex flex-1 items-center gap-2">
                  <input type="checkbox" checked={s.enabled} onChange={(e) => setSections((all) => all.map((x) => (x.id === s.id ? { ...x, enabled: e.target.checked } : x)))} className="h-4 w-4 accent-gold" />
                  <span className={s.enabled ? "" : "text-muted line-through"}>{t(`section.${s.id}`)}</span>
                </label>
                <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={t("moveUp")} className="min-h-11 min-w-11 grid place-items-center rounded p-1 hover:bg-gold-soft disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => move(i, i + 1)} disabled={i === sections.length - 1} aria-label={t("moveDown")} className="min-h-11 min-w-11 grid place-items-center rounded p-1 hover:bg-gold-soft disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
              </li>
            ))}
          </ol>
        </Panel>


    </div>
  );
}
