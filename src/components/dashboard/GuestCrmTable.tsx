"use client";

import { useMemo, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Copy, Download, Eye, FileSpreadsheet, Pencil, Plus, Send, Trash2, Upload, X } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { HONORIFICS, buildInviteMessage, formatGuestName, telegramShareUrl } from "@/lib/khmer/honorifics";
import { deleteGuest, importGuests, upsertGuest } from "@/server/actions/guests";

export interface GuestRow {
  id: string; inviteToken: string; honorific: string; fullName: string; side: "groom" | "bride" | "mutual"; groupTag: string;
  phone: string | null; telegramHandle: string | null; maxPartySize: number; tableId: string | null; tableLabel: string | null;
  openCount: number; checkedIn: boolean; rsvp: "attending" | "declined" | "maybe" | null; partySize: number | null;
}

interface Ctx { weddingId: string; slug: string; primaryLocale: "km" | "en"; coupleKm: string; coupleEn: string; dateKm: string; dateEn: string }

const RSVP_STYLE = { attending: "bg-emerald-50 text-emerald-800", maybe: "bg-amber-50 text-amber-800", declined: "bg-stone-100 text-stone-600" } as const;
const EMPTY = { honorific: "លោក/លោកស្រី", fullName: "", side: "mutual", groupTag: "friends", phone: "", telegramHandle: "", maxPartySize: 2, tableId: "" };

function ShareDialog({ guest, ctx, onClose }: { guest: GuestRow; ctx: Ctx; onClose: () => void }) {
  const t = useTranslations("dash.guests");
  const [lang, setLang] = useState<"km" | "en">(ctx.primaryLocale);
  const [copied, setCopied] = useState<string | null>(null);
  const url = `${window.location.origin}/${lang}/w/${ctx.slug}?g=${guest.inviteToken}`;
  const message = buildInviteMessage({
    locale: lang, guestName: formatGuestName(guest.honorific, guest.fullName, lang),
    coupleNames: lang === "km" ? ctx.coupleKm : ctx.coupleEn, dateText: lang === "km" ? ctx.dateKm : ctx.dateEn, url,
  });
  const copy = (text: string, key: string) => navigator.clipboard.writeText(text).then(() => { setCopied(key); setTimeout(() => setCopied(null), 1500); });
  return (
    <div role="dialog" aria-modal="true" aria-label={t("share")} className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" onClick={onClose}>
      <div className="card w-full max-w-lg space-y-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">{t("shareTitle", { name: guest.fullName })}</h2>
          <button type="button" aria-label={t("close")} onClick={onClose} className="rounded p-1 hover:bg-gold-soft"><X className="h-4 w-4" /></button>
        </div>
        <div className="inline-flex rounded-md border border-line p-0.5 text-xs">
          {(["km", "en"] as const).map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`rounded px-2 py-1 ${lang === l ? "bg-ink text-white" : ""}`}>{l === "km" ? "ខ្មែរ" : "English"}</button>)}
        </div>
        <textarea readOnly value={message} rows={6} aria-label={t("message")} className="input leading-[1.9]" />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-ghost text-xs" onClick={() => copy(url, "link")}><Copy className="h-3.5 w-3.5" />{copied === "link" ? t("copied") : t("copyLink")}</button>
          <button type="button" className="btn-ghost text-xs" onClick={() => copy(message, "msg")}><Copy className="h-3.5 w-3.5" />{copied === "msg" ? t("copied") : t("copyMessage")}</button>
          <a href={telegramShareUrl(url, message.replace(url, "").trim())} target="_blank" rel="noopener noreferrer" className="btn-gold text-xs"><Send className="h-3.5 w-3.5" />{t("openTelegram")}</a>
          <a href={url} target="_blank" rel="noopener noreferrer" className="btn-ghost text-xs"><Eye className="h-3.5 w-3.5" />{t("preview")}</a>
        </div>
      </div>
    </div>
  );
}

function GuestForm({ ctx, tables, guest, onDone }: { ctx: Ctx; tables: { id: string; label: string }[]; guest: GuestRow | null; onDone: () => void }) {
  const t = useTranslations("dash.guests");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const init = guest ? { ...guest, phone: guest.phone ?? "", telegramHandle: guest.telegramHandle ?? "", tableId: guest.tableId ?? "" } : EMPTY;
  return (
    <form
      className="card grid gap-3 sm:grid-cols-4"
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget));
        start(async () => {
          const r = await upsertGuest(ctx.weddingId, guest?.id ?? null, { ...f, tableId: f.tableId || null });
          if (r.ok) onDone(); else setError(r.error);
        });
      }}
    >
      <h2 className="text-sm font-semibold sm:col-span-4">{guest ? t("editGuest") : t("addGuest")}</h2>
      <div>
        <label className="label" htmlFor="g-hon">{t("honorific")}</label>
        <input id="g-hon" name="honorific" list="honorifics" required defaultValue={init.honorific} className="input" />
        <datalist id="honorifics">{HONORIFICS.map((h) => <option key={h.km} value={h.km}>{h.en}</option>)}</datalist>
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="g-name">{t("fullName")}</label>
        <input id="g-name" name="fullName" required maxLength={120} defaultValue={init.fullName} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="g-party">{t("maxParty")}</label>
        <input id="g-party" name="maxPartySize" type="number" min={1} max={20} defaultValue={init.maxPartySize} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="g-side">{t("side")}</label>
        <select id="g-side" name="side" defaultValue={init.side} className="input">
          {(["groom", "bride", "mutual"] as const).map((s) => <option key={s} value={s}>{t(`sides.${s}`)}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="g-group">{t("group")}</label>
        <select id="g-group" name="groupTag" defaultValue={init.groupTag} className="input">
          {(["family", "friends", "colleagues", "vip"] as const).map((g) => <option key={g} value={g}>{t(`groups.${g}`)}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="g-phone">{t("phone")}</label>
        <input id="g-phone" name="phone" type="tel" defaultValue={init.phone} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="g-tg">Telegram</label>
        <input id="g-tg" name="telegramHandle" placeholder="@username" defaultValue={init.telegramHandle} className="input" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="g-table">{t("table")}</label>
        <select id="g-table" name="tableId" defaultValue={init.tableId} className="input">
          <option value="">{t("unassigned")}</option>
          {tables.map((tb) => <option key={tb.id} value={tb.id}>{tb.label}</option>)}
        </select>
      </div>
      <div className="flex items-end gap-2 sm:col-span-2">
        <button type="submit" disabled={pending} className="btn-gold">{pending ? "…" : t("saveGuest")}</button>
        <button type="button" onClick={onDone} className="btn-ghost">{t("cancel")}</button>
      </div>
      {error && <p role="alert" className="text-sm text-red-700 sm:col-span-4">{error}</p>}
    </form>
  );
}

export function GuestCrmTable({ ctx, guests, tables }: { ctx: Ctx; guests: GuestRow[]; tables: { id: string; label: string }[] }) {
  const t = useTranslations("dash.guests");
  const router = useRouter();
  const [q, setQ] = useState("");
  const [side, setSide] = useState("");
  const [rsvp, setRsvp] = useState("");
  const [editing, setEditing] = useState<GuestRow | "new" | null>(null);
  const [sharing, setSharing] = useState<GuestRow | null>(null);
  const [importMsg, setImportMsg] = useState<{ text: string; errors: { row: number; message: string }[] } | null>(null);
  const [pending, start] = useTransition();

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return guests.filter((g) =>
      (!needle || `${g.honorific} ${g.fullName} ${g.phone ?? ""} ${g.telegramHandle ?? ""}`.toLowerCase().includes(needle)) &&
      (!side || g.side === side) &&
      (!rsvp || (rsvp === "none" ? !g.rsvp : g.rsvp === rsvp)));
  }, [guests, q, side, rsvp]);

  const done = () => { setEditing(null); router.refresh(); };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{t("title")} <span className="text-base font-normal text-muted">({guests.length})</span></h1>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-gold" onClick={() => setEditing("new")}><Plus className="h-4 w-4" />{t("addGuest")}</button>
          <label className="btn-ghost cursor-pointer">
            <Upload className="h-4 w-4" />{pending ? "…" : t("import")}
            <input type="file" accept=".xlsx,.xls,.csv" className="sr-only" onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              const form = new FormData();
              form.append("file", file);
              start(async () => {
                const r = await importGuests(ctx.weddingId, form);
                setImportMsg({ text: r.error ?? t("imported", { n: r.imported, bad: r.errors.length }), errors: r.errors });
                router.refresh();
              });
            }} />
          </label>
          <a href={`/api/guests/${ctx.weddingId}/export?template=1`} className="btn-ghost"><FileSpreadsheet className="h-4 w-4" />{t("template")}</a>
          <a href={`/api/guests/${ctx.weddingId}/export`} className="btn-ghost"><Download className="h-4 w-4" />{t("export")}</a>
        </div>
      </div>

      {importMsg && (
        <div role="status" className="card border-gold/50 bg-gold-soft/30 text-sm">
          <p>{importMsg.text}</p>
          {importMsg.errors.length > 0 && (
            <ul className="mt-2 max-h-40 list-disc overflow-y-auto pl-5 text-xs text-red-800">
              {importMsg.errors.map((er) => <li key={er.row}>{t("row", { n: er.row })}: {er.message}</li>)}
            </ul>
          )}
        </div>
      )}

      {editing && <GuestForm key={editing === "new" ? "new" : editing.id} ctx={ctx} tables={tables} guest={editing === "new" ? null : editing} onDone={done} />}

      <div className="flex flex-wrap gap-2">
        <input type="search" aria-label={t("search")} placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} className="input max-w-xs" />
        <select aria-label={t("side")} value={side} onChange={(e) => setSide(e.target.value)} className="input w-auto">
          <option value="">{t("allSides")}</option>
          {(["groom", "bride", "mutual"] as const).map((s) => <option key={s} value={s}>{t(`sides.${s}`)}</option>)}
        </select>
        <select aria-label="RSVP" value={rsvp} onChange={(e) => setRsvp(e.target.value)} className="input w-auto">
          <option value="">{t("allRsvp")}</option>
          {(["attending", "maybe", "declined"] as const).map((s) => <option key={s} value={s}>{t(`rsvp.${s}`)}</option>)}
          <option value="none">{t("rsvp.none")}</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="border-b border-line bg-alabaster text-left text-xs text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">{t("guest")}</th>
              <th className="px-3 py-2 font-medium">{t("side")}</th>
              <th className="px-3 py-2 font-medium">{t("table")}</th>
              <th className="px-3 py-2 font-medium">{t("opened")}</th>
              <th className="px-3 py-2 font-medium">RSVP</th>
              <th className="px-3 py-2 text-right font-medium">{t("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((g) => (
              <tr key={g.id} className="border-b border-line last:border-0 hover:bg-alabaster/60">
                <td className="px-3 py-2">
                  <span className="mr-1.5 rounded bg-gold-soft px-1.5 py-0.5 text-[11px] text-gold">{g.honorific}</span>
                  <span className="font-medium">{g.fullName}</span>
                  {g.groupTag === "vip" && <span className="ml-1.5 rounded bg-ink px-1.5 py-0.5 text-[10px] text-white">VIP</span>}
                  {g.checkedIn && <span className="ml-1.5 text-[11px] text-emerald-700">✓ {t("checkedIn")}</span>}
                </td>
                <td className="px-3 py-2 text-muted">{t(`sides.${g.side}`)} · {t(`groups.${g.groupTag as "family"}`)}</td>
                <td className="px-3 py-2 text-muted">{g.tableLabel ?? "—"}</td>
                <td className="px-3 py-2">{g.openCount > 0 ? <span className="text-emerald-700">{t("openedTimes", { n: g.openCount })}</span> : <span className="text-muted">—</span>}</td>
                <td className="px-3 py-2">
                  {g.rsvp ? <span className={`rounded-full px-2 py-0.5 text-xs ${RSVP_STYLE[g.rsvp]}`}>{t(`rsvp.${g.rsvp}`)}{g.rsvp !== "declined" && g.partySize ? ` · ${g.partySize}` : ""}</span> : <span className="text-xs text-muted">{t("rsvp.none")}</span>}
                </td>
                <td className="px-3 py-2">
                  <div className="flex justify-end gap-1">
                    <button type="button" aria-label={t("share")} title={t("share")} onClick={() => setSharing(g)} className="rounded p-1.5 text-gold hover:bg-gold-soft"><Send className="h-4 w-4" /></button>
                    <button type="button" aria-label={t("editGuest")} title={t("editGuest")} onClick={() => setEditing(g)} className="rounded p-1.5 hover:bg-gold-soft"><Pencil className="h-4 w-4" /></button>
                    <button type="button" aria-label={t("delete")} title={t("delete")} onClick={() => {
                      if (!confirm(t("confirmDelete", { name: g.fullName }))) return;
                      start(async () => { await deleteGuest(ctx.weddingId, g.id); router.refresh(); });
                    }} className="rounded p-1.5 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={6} className="px-3 py-8 text-center text-muted">{t("empty")}</td></tr>}
          </tbody>
        </table>
      </div>
      {sharing && <ShareDialog guest={sharing} ctx={ctx} onClose={() => setSharing(null)} />}
    </div>
  );
}
