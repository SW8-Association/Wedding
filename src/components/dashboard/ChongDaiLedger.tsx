"use client";

import { useMemo, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Download, Trash2 } from "lucide-react";
import { GIFT_METHODS } from "@/db/schema";
import { useRouter } from "@/i18n/navigation";
import { addGift, deleteGift } from "@/server/actions/operations";

export interface LedgerRow {
  id: string; giverName: string; amountUsd: number; amountKhr: number; method: (typeof GIFT_METHODS)[number];
  note: string | null; recordedBy: string | null; createdAt: string;
}

export const fmtUsd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const fmtKhr = (n: number) => `៛${n.toLocaleString("en-US")}`;

/** Quick Chong Dai entry — used on the ledger page and right after a check-in. */
export function QuickGiftForm({ weddingId, guestId, defaultName, onSaved }: { weddingId: string; guestId?: string | null; defaultName?: string; onSaved?: () => void }) {
  const t = useTranslations("dash.ledger");
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [pending, start] = useTransition();
  return (
    <form
      className="grid gap-2 sm:grid-cols-6"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const f = Object.fromEntries(new FormData(form));
        start(async () => {
          const r = await addGift(weddingId, { ...f, guestId: guestId ?? null, amountUsd: f.amountUsd || 0, amountKhr: f.amountKhr || 0 });
          if (!r.ok) { setError(r.error); setOk(false); return; }
          setError(null); setOk(true); form.reset(); onSaved?.(); router.refresh();
        });
      }}
    >
      <input name="giverName" required aria-label={t("giver")} placeholder={t("giver")} defaultValue={defaultName} className="input sm:col-span-2" />
      <input name="amountUsd" inputMode="decimal" pattern="\d+(\.\d{1,2})?" aria-label="USD" placeholder="USD $" className="input" />
      <input name="amountKhr" inputMode="numeric" pattern="\d+" aria-label="KHR" placeholder="KHR ៛" className="input" />
      <select name="method" aria-label={t("method")} defaultValue="cash" className="input">
        {GIFT_METHODS.map((m) => <option key={m} value={m}>{t(`methods.${m}`)}</option>)}
      </select>
      <button type="submit" disabled={pending} className="btn-gold">{pending ? "…" : t("record")}</button>
      <input name="note" aria-label={t("note")} placeholder={t("notePlaceholder")} className="input sm:col-span-6" />
      {error && <p role="alert" className="text-xs text-red-700 sm:col-span-6">{error}</p>}
      {ok && <p role="status" className="text-xs text-emerald-700 sm:col-span-6">{t("recorded")}</p>}
    </form>
  );
}

export function ChongDaiLedger({ weddingId, rows }: { weddingId: string; rows: LedgerRow[] }) {
  const t = useTranslations("dash.ledger");
  const router = useRouter();
  const [q, setQ] = useState("");
  const [method, setMethod] = useState("");
  const [, start] = useTransition();

  const filtered = useMemo(() => rows.filter((r) =>
    (!method || r.method === method) && (!q || `${r.giverName} ${r.note ?? ""}`.toLowerCase().includes(q.toLowerCase()))), [rows, q, method]);
  const totals = filtered.reduce((s, r) => ({ usd: s.usd + r.amountUsd, khr: s.khr + r.amountKhr }), { usd: 0, khr: 0 });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{t("title")}</h1>
        <a href={`/api/ledger/${weddingId}/export`} className="btn-ghost"><Download className="h-4 w-4" />{t("export")}</a>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="card p-4"><p className="text-xs text-muted">{t("totalUsd")}</p><p className="text-2xl font-semibold tabular-nums">{fmtUsd(totals.usd)}</p></div>
        <div className="card p-4"><p className="text-xs text-muted">{t("totalKhr")}</p><p className="text-2xl font-semibold tabular-nums">{fmtKhr(totals.khr)}</p></div>
        <div className="card p-4"><p className="text-xs text-muted">{t("entries")}</p><p className="text-2xl font-semibold tabular-nums">{filtered.length}</p></div>
      </div>
      <section className="card space-y-2">
        <h2 className="text-sm font-semibold">{t("addEntry")}</h2>
        <QuickGiftForm weddingId={weddingId} />
      </section>
      <div className="flex flex-wrap gap-2">
        <input type="search" aria-label={t("search")} placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} className="input max-w-xs" />
        <select aria-label={t("method")} value={method} onChange={(e) => setMethod(e.target.value)} className="input w-auto">
          <option value="">{t("allMethods")}</option>
          {GIFT_METHODS.map((m) => <option key={m} value={m}>{t(`methods.${m}`)}</option>)}
        </select>
      </div>
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[680px] text-sm">
          <thead className="border-b border-line bg-alabaster text-left text-xs text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">{t("giver")}</th>
              <th className="px-3 py-2 text-right font-medium">USD</th>
              <th className="px-3 py-2 text-right font-medium">KHR</th>
              <th className="px-3 py-2 font-medium">{t("method")}</th>
              <th className="px-3 py-2 font-medium">{t("note")}</th>
              <th className="px-3 py-2"><span className="sr-only">{t("delete")}</span></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-b border-line last:border-0">
                <td className="px-3 py-2">
                  {r.giverName}
                  {r.recordedBy === "guest" && <span className="ml-1.5 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] text-amber-800">{t("guestReported")}</span>}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">{r.amountUsd ? fmtUsd(r.amountUsd) : "—"}</td>
                <td className="px-3 py-2 text-right tabular-nums">{r.amountKhr ? fmtKhr(r.amountKhr) : "—"}</td>
                <td className="px-3 py-2 text-muted">{t(`methods.${r.method}`)}</td>
                <td className="px-3 py-2 text-muted">{r.note ?? ""}</td>
                <td className="px-3 py-2 text-right">
                  <button type="button" aria-label={t("delete")} onClick={() => confirm(t("confirmDelete")) && start(async () => { await deleteGift(weddingId, r.id); router.refresh(); })} className="rounded p-1 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={6} className="px-3 py-8 text-center text-muted">{t("empty")}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
