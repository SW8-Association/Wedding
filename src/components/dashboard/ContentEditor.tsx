"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Plus, Trash2, Wand2 } from "lucide-react";
import type { BilingualText, KhqrAccountConfig, WeddingContent } from "@/db/schema";
import type { InvitationData } from "@/components/invitation/types";
import { buildKhqrString } from "@/lib/khmer/khqr";
import { traditionalKhmerSchedule } from "@/lib/khmer/ceremony-presets";
import { resolveMapsLink, saveContent } from "@/server/actions/wedding";
import type { ActionResult } from "@/server/access";
import { LivePreview, Panel, SaveBar } from "./EditorChrome";
import { uploadFile } from "./upload";

const uid = () => Math.random().toString(36).slice(2, 10);

function Bi({ label, value, onChange, area }: { label: string; value: BilingualText; onChange: (v: BilingualText) => void; area?: boolean }) {
  const Field = area ? "textarea" : "input";
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {(["km", "en"] as const).map((l) => (
          <Field key={l} lang={l} aria-label={`${label} (${l})`} placeholder={l === "km" ? "ខ្មែរ" : "English"} value={value[l]}
            onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...value, [l]: e.target.value })}
            className={`input ${area ? "min-h-24 leading-[1.9]" : ""}`} />
        ))}
      </div>
    </fieldset>
  );
}

function khqrError(a: KhqrAccountConfig): string | null {
  if (a.mode !== "emvco_dynamic") return a.staticQrImageUrl ? null : "—";
  try { buildKhqrString({ accountID: a.bakongAccountId ?? "", merchantName: a.merchantName || a.label, merchantCity: a.merchantCity, currency: a.currency }); return null; }
  catch (e) { return (e as Error).message; }
}

export function ContentEditor({ weddingId, initial }: { weddingId: string; initial: InvitationData }) {
  const t = useTranslations("dash.content");
  const [content, setContent] = useState<WeddingContent>(initial.content);
  const [accounts, setAccounts] = useState<KhqrAccountConfig[]>(initial.khqrAccounts);
  const [saved, setSaved] = useState(JSON.stringify([initial.content, initial.khqrAccounts]));
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  const [note, setNote] = useState<string | null>(null);
  const dirty = JSON.stringify([content, accounts]) !== saved;

  /** Immutable update via a cloned draft — keeps deeply nested bilingual edits readable. */
  const edit = (fn: (d: WeddingContent) => void) => setContent((c) => { const d = structuredClone(c); fn(d); return d; });
  const editAcc = (i: number, p: Partial<KhqrAccountConfig>) => setAccounts((a) => a.map((x, j) => (j === i ? { ...x, ...p } : x)));

  function save() {
    start(async () => {
      const r = await saveContent(weddingId, content, accounts);
      setResult(r);
      if (r.ok) setSaved(JSON.stringify([content, accounts]));
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(340px,1fr)_auto]">
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">{t("title")}</h1>

        <Panel title={t("couple")}>
          <Bi label={t("groomName")} value={content.groom.name} onChange={(v) => edit((d) => { d.groom.name = v; })} />
          <Bi label={t("groomInitial")} value={content.groom.initial} onChange={(v) => edit((d) => { d.groom.initial = v; })} />
          <Bi label={t("brideName")} value={content.bride.name} onChange={(v) => edit((d) => { d.bride.name = v; })} />
          <Bi label={t("brideInitial")} value={content.bride.initial} onChange={(v) => edit((d) => { d.bride.initial = v; })} />
        </Panel>

        <Panel title={t("parents")}>
          <Bi label={t("groomFather")} value={content.groomParents.father} onChange={(v) => edit((d) => { d.groomParents.father = v; })} />
          <Bi label={t("groomMother")} value={content.groomParents.mother} onChange={(v) => edit((d) => { d.groomParents.mother = v; })} />
          <Bi label={t("brideFather")} value={content.brideParents.father} onChange={(v) => edit((d) => { d.brideParents.father = v; })} />
          <Bi label={t("brideMother")} value={content.brideParents.mother} onChange={(v) => edit((d) => { d.brideParents.mother = v; })} />
        </Panel>

        <Panel title={t("wording")}>
          <Bi area label={t("invitationText")} value={content.invitationText} onChange={(v) => edit((d) => { d.invitationText = v; })} />
          <Bi area label={t("closingText")} value={content.closingText} onChange={(v) => edit((d) => { d.closingText = v; })} />
          <div className="w-40">
            <label className="label" htmlFor="receptionTime">{t("receptionTime")}</label>
            <input id="receptionTime" type="time" className="input" value={content.receptionTime} onChange={(e) => edit((d) => { d.receptionTime = e.target.value; })} />
          </div>
        </Panel>

        <Panel
          title={t("schedule")}
          actions={
            <button type="button" className="btn-ghost px-2.5 py-1 text-xs" onClick={() => { if (confirm(t("templateConfirm"))) edit((d) => { d.schedule = traditionalKhmerSchedule(initial.weddingDate); }); }}>
              <Wand2 className="h-3.5 w-3.5" />{t("loadTemplate")}
            </button>
          }
        >
          {content.schedule.map((day, di) => (
            <div key={day.id} className="space-y-2 rounded-lg border border-line p-3">
              <div className="flex items-end gap-2">
                <div className="flex-1"><Bi label={t("dayLabel")} value={day.label} onChange={(v) => edit((d) => { d.schedule[di].label = v; })} /></div>
                <div>
                  <label className="label" htmlFor={`day-${day.id}`}>{t("date")}</label>
                  <input id={`day-${day.id}`} type="date" className="input" value={day.date} onChange={(e) => edit((d) => { d.schedule[di].date = e.target.value; })} />
                </div>
                <button type="button" aria-label={t("remove")} className="btn-danger px-2" onClick={() => edit((d) => { d.schedule.splice(di, 1); })}><Trash2 className="h-4 w-4" /></button>
              </div>
              {day.items.map((it, ii) => (
                <div key={ii} className="grid gap-2 border-t border-line pt-2 sm:grid-cols-[90px_1fr_auto]">
                  <input type="time" aria-label={t("time")} className="input" value={it.time} onChange={(e) => edit((d) => { d.schedule[di].items[ii].time = e.target.value; })} />
                  <div className="space-y-2">
                    <Bi label={t("itemTitle")} value={it.title} onChange={(v) => edit((d) => { d.schedule[di].items[ii].title = v; })} />
                    <Bi label={t("attire")} value={it.attire ?? { km: "", en: "" }} onChange={(v) => edit((d) => { d.schedule[di].items[ii].attire = v; })} />
                  </div>
                  <button type="button" aria-label={t("remove")} className="self-start rounded p-2 text-red-700 hover:bg-red-50" onClick={() => edit((d) => { d.schedule[di].items.splice(ii, 1); })}><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
              <button type="button" className="btn-ghost px-2.5 py-1 text-xs" onClick={() => edit((d) => { d.schedule[di].items.push({ time: "08:00", title: { km: "", en: "" } }); })}><Plus className="h-3.5 w-3.5" />{t("addItem")}</button>
            </div>
          ))}
          <button type="button" className="btn-ghost text-xs" onClick={() => edit((d) => { d.schedule.push({ id: uid(), label: { km: `ថ្ងៃទី${d.schedule.length + 1}`, en: `Day ${d.schedule.length + 1}` }, date: initial.weddingDate, items: [] }); })}><Plus className="h-3.5 w-3.5" />{t("addDay")}</button>
        </Panel>

        <Panel title={t("venues")}>
          {content.venues.map((v, vi) => (
            <div key={v.id} className="space-y-2 rounded-lg border border-line p-3">
              <div className="flex gap-2">
                <select aria-label={t("kind")} className="input w-40" value={v.kind} onChange={(e) => edit((d) => { d.venues[vi].kind = e.target.value as "ceremony" | "reception"; })}>
                  <option value="ceremony">{t("ceremony")}</option>
                  <option value="reception">{t("reception")}</option>
                </select>
                <input type="time" aria-label={t("time")} className="input w-32" value={v.time} onChange={(e) => edit((d) => { d.venues[vi].time = e.target.value; })} />
                <button type="button" aria-label={t("remove")} className="btn-danger ml-auto px-2" onClick={() => edit((d) => { d.venues.splice(vi, 1); })}><Trash2 className="h-4 w-4" /></button>
              </div>
              <Bi label={t("venueName")} value={v.name} onChange={(val) => edit((d) => { d.venues[vi].name = val; })} />
              <Bi label={t("address")} value={v.address} onChange={(val) => edit((d) => { d.venues[vi].address = val; })} />
              <div>
                <label className="label" htmlFor={`maps-${v.id}`}>{t("mapsUrl")}</label>
                <div className="flex gap-2">
                  <input id={`maps-${v.id}`} className="input" placeholder="https://maps.app.goo.gl/…" value={v.mapsUrl} onChange={(e) => edit((d) => { d.venues[vi].mapsUrl = e.target.value; })} />
                  <button type="button" className="btn-ghost shrink-0 text-xs" onClick={async () => {
                    const r = await resolveMapsLink(v.mapsUrl);
                    if ("url" in r) edit((d) => { d.venues[vi].mapsUrl = r.url; });
                    setNote("url" in r ? t("resolved") : t("resolveFailed"));
                  }}>{t("resolve")}</button>
                </div>
              </div>
            </div>
          ))}
          <button type="button" className="btn-ghost text-xs" onClick={() => edit((d) => { d.venues.push({ id: uid(), kind: "reception", name: { km: "", en: "" }, address: { km: "", en: "" }, time: d.receptionTime, mapsUrl: "" }); })}><Plus className="h-3.5 w-3.5" />{t("addVenue")}</button>
          {note && <p className="text-xs text-muted" role="status">{note}</p>}
        </Panel>

        <Panel title={t("story")}>
          {content.story.map((m, si) => (
            <div key={m.id} className="space-y-2 rounded-lg border border-line p-3">
              <div className="flex gap-2">
                <input aria-label={t("milestoneDate")} placeholder="2019" className="input w-32" value={m.date} onChange={(e) => edit((d) => { d.story[si].date = e.target.value; })} />
                <label className="btn-ghost cursor-pointer text-xs">
                  {m.photoUrl ? t("changePhoto") : t("addPhoto")}
                  <input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try { const url = await uploadFile(f); edit((d) => { d.story[si].photoUrl = url; }); } catch (err) { setNote((err as Error).message); }
                  }} />
                </label>
                <button type="button" aria-label={t("remove")} className="btn-danger ml-auto px-2" onClick={() => edit((d) => { d.story.splice(si, 1); })}><Trash2 className="h-4 w-4" /></button>
              </div>
              <Bi label={t("milestoneTitle")} value={m.title} onChange={(v) => edit((d) => { d.story[si].title = v; })} />
              <Bi area label={t("milestoneBody")} value={m.body} onChange={(v) => edit((d) => { d.story[si].body = v; })} />
            </div>
          ))}
          <button type="button" className="btn-ghost text-xs" onClick={() => edit((d) => { d.story.push({ id: uid(), date: "", title: { km: "", en: "" }, body: { km: "", en: "" } }); })}><Plus className="h-3.5 w-3.5" />{t("addMilestone")}</button>
        </Panel>

        <Panel title={t("khqr")}>
          <p className="text-xs text-muted">{t("khqrHint")}</p>
          {accounts.map((a, ai) => {
            const err = khqrError(a);
            return (
              <div key={a.id} className="grid gap-2 rounded-lg border border-line p-3 sm:grid-cols-2">
                <label className="flex min-h-11 items-center gap-2 text-sm sm:col-span-2">
                  <input type="radio" name="gift-account" checked={ai === 0} onChange={() =>
                    setAccounts(all => [a, ...all.filter((_, i) => i !== ai)])} />
                  {t("showQr")}
                </label>
                <input aria-label={t("accLabel")} placeholder={t("accLabel")} className="input sm:col-span-2" value={a.label} onChange={(e) => editAcc(ai, { label: e.target.value })} />
                <select aria-label={t("currency")} className="input" value={a.currency} onChange={(e) => editAcc(ai, { currency: e.target.value as "USD" | "KHR" })}>
                  <option value="USD">USD ($)</option><option value="KHR">KHR (៛)</option>
                </select>
                <select aria-label={t("mode")} className="input" value={a.mode} onChange={(e) => editAcc(ai, { mode: e.target.value as KhqrAccountConfig["mode"] })}>
                  <option value="emvco_dynamic">{t("modeDynamic")}</option><option value="static_image">{t("modeStatic")}</option>
                </select>
                {a.mode === "emvco_dynamic" ? (
                  <>
                    <input aria-label="Bakong ID" placeholder="name@aba" className="input" value={a.bakongAccountId ?? ""} onChange={(e) => editAcc(ai, { bakongAccountId: e.target.value })} />
                    <input aria-label={t("merchantName")} placeholder={t("merchantName")} maxLength={25} className="input" value={a.merchantName ?? ""} onChange={(e) => editAcc(ai, { merchantName: e.target.value })} />
                    <input aria-label={t("merchantCity")} placeholder="Phnom Penh" maxLength={15} className="input" value={a.merchantCity ?? ""} onChange={(e) => editAcc(ai, { merchantCity: e.target.value })} />
                  </>
                ) : (
                  <label className="btn-ghost cursor-pointer text-xs sm:col-span-2">
                    {a.staticQrImageUrl ? t("changeQr") : t("uploadQr")}
                    <input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try { editAcc(ai, { staticQrImageUrl: await uploadFile(f) }); } catch (err) { setNote((err as Error).message); }
                    }} />
                  </label>
                )}
                <input aria-label={t("accountNumber")} placeholder={t("accountNumber")} className="input" value={a.accountNumber ?? ""} onChange={(e) => editAcc(ai, { accountNumber: e.target.value })} />
                <div className="flex items-center justify-between gap-2 sm:col-span-2">
                  <p className={`text-xs ${err ? "text-red-700" : "text-emerald-700"}`}>{err ? (err === "—" ? t("needQrImage") : err) : t("khqrValid")}</p>
                  <button type="button" aria-label={t("remove")} className="btn-danger px-2" onClick={() => setAccounts((x) => x.filter((_, j) => j !== ai))}><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            );
          })}
          <button type="button" className="btn-ghost text-xs" onClick={() => setAccounts((a) => [...a, { id: uid(), label: "ABA Bank", currency: "USD", mode: "emvco_dynamic", merchantCity: "Phnom Penh" }])}><Plus className="h-3.5 w-3.5" />{t("addAccount")}</button>
        </Panel>

        <SaveBar dirty={dirty} pending={pending} result={result} onSave={save} />
      </div>
      <LivePreview data={{ ...initial, content, khqrAccounts: accounts }} />
    </div>
  );
}
