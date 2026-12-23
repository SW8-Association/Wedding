"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, Pencil, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { assignGuest, deleteTable, upsertTable } from "@/server/actions/operations";

export interface PlannerTable { id: string; tableNumber: number; label: string; capacity: number; zone: string | null }
export interface PlannerGuest { id: string; name: string; tableId: string | null; seats: number; side: string }

/** Round banquet table: one dot per seat around the rim, filled seats in gold, overflow in red. */
function TableCircle({ capacity, used }: { capacity: number; used: number }) {
  const n = Math.max(capacity, used);
  return (
    <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden>
      <circle cx="60" cy="60" r="30" className="fill-gold-soft stroke-gold" strokeWidth="1.5" />
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const over = i >= capacity;
        return (
          <circle key={i} cx={60 + Math.cos(a) * 46} cy={60 + Math.sin(a) * 46} r="7"
            className={over ? "fill-red-600" : i < used ? "fill-gold" : "fill-white stroke-line"} strokeWidth="1.5" />
        );
      })}
    </svg>
  );
}

export function TablePlannerBoard({ weddingId, tables, guests }: { weddingId: string; tables: PlannerTable[]; guests: PlannerGuest[] }) {
  const t = useTranslations("dash.tables");
  const router = useRouter();
  const [editing, setEditing] = useState<PlannerTable | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) => start(async () => {
    const r = await fn();
    if (!r.ok) setError(r.error === "table_number_taken" ? t("numberTaken") : r.error ?? "error");
    else { setError(null); setEditing(null); router.refresh(); }
  });

  const unassigned = guests.filter((g) => !g.tableId);
  const nextNumber = Math.max(0, ...tables.map((x) => x.tableNumber)) + 1;
  const tableOptions = tables.map((tb) => <option key={tb.id} value={tb.id}>{tb.tableNumber} — {tb.label}</option>);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{t("title")}</h1>
        <button type="button" className="btn-gold" onClick={() => setEditing("new")}><Plus className="h-4 w-4" />{t("addTable")}</button>
      </div>

      {editing && (
        <form className="card grid gap-3 sm:grid-cols-5" onSubmit={(e) => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(e.currentTarget));
          run(() => upsertTable(weddingId, editing === "new" ? null : editing.id, f));
        }}>
          <div><label className="label" htmlFor="tb-n">{t("number")}</label><input id="tb-n" name="tableNumber" type="number" min={1} required defaultValue={editing === "new" ? nextNumber : editing.tableNumber} className="input" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="tb-l">{t("label")}</label><input id="tb-l" name="label" required defaultValue={editing === "new" ? "" : editing.label} className="input" /></div>
          <div><label className="label" htmlFor="tb-c">{t("capacity")}</label><input id="tb-c" name="capacity" type="number" min={1} max={30} required defaultValue={editing === "new" ? 10 : editing.capacity} className="input" /></div>
          <div><label className="label" htmlFor="tb-z">{t("zone")}</label><input id="tb-z" name="zone" defaultValue={editing === "new" ? "main" : editing.zone ?? ""} className="input" /></div>
          <div className="flex gap-2 sm:col-span-5">
            <button type="submit" disabled={pending} className="btn-gold">{t("save")}</button>
            <button type="button" className="btn-ghost" onClick={() => setEditing(null)}>{t("cancel")}</button>
          </div>
        </form>
      )}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
        <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {tables.map((tb) => {
            const seated = guests.filter((g) => g.tableId === tb.id);
            const used = seated.reduce((s, g) => s + g.seats, 0);
            const over = used > tb.capacity;
            return (
              <li key={tb.id} className={`card space-y-2 p-4 ${over ? "border-red-300" : ""}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{t("tableN", { n: tb.tableNumber })}</p>
                    <p className="text-xs text-muted">{tb.label}{tb.zone ? ` · ${tb.zone}` : ""}</p>
                  </div>
                  <div className="flex">
                    <button type="button" aria-label={t("edit")} onClick={() => setEditing(tb)} className="rounded p-1 hover:bg-gold-soft"><Pencil className="h-3.5 w-3.5" /></button>
                    <button type="button" aria-label={t("delete")} onClick={() => confirm(t("confirmDelete")) && run(() => deleteTable(weddingId, tb.id))} className="rounded p-1 text-red-700 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <TableCircle capacity={tb.capacity} used={used} />
                  <p className={`text-sm tabular-nums ${over ? "font-semibold text-red-700" : "text-muted"}`}>
                    {over && <AlertTriangle className="mr-1 inline h-4 w-4" aria-hidden />}
                    {t("seatsUsed", { used, capacity: tb.capacity })}
                    {over && <span className="block text-xs">{t("overCapacity")}</span>}
                  </p>
                </div>
                <ul className="space-y-1 text-sm">
                  {seated.map((g) => (
                    <li key={g.id} className="flex items-center justify-between gap-2 rounded bg-alabaster px-2 py-1">
                      <span className="truncate">{g.name} <span className="text-xs text-muted">×{g.seats}</span></span>
                      <button type="button" aria-label={t("unseat", { name: g.name })} onClick={() => run(() => assignGuest(weddingId, g.id, null))} className="rounded p-0.5 hover:bg-white"><X className="h-3.5 w-3.5" /></button>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
          {tables.length === 0 && <li className="text-muted">{t("noTables")}</li>}
        </ul>

        <aside className="card h-fit space-y-2 p-4 lg:sticky lg:top-20">
          <h2 className="text-sm font-semibold">{t("unassigned")} ({unassigned.length})</h2>
          <p className="text-xs text-muted">{t("seatsHint")}</p>
          <ul className="max-h-[60vh] space-y-1.5 overflow-y-auto">
            {unassigned.map((g) => (
              <li key={g.id} className="space-y-1 rounded border border-line p-2 text-sm">
                <p className="truncate">{g.name} <span className="text-xs text-muted">×{g.seats}</span></p>
                <select aria-label={t("assignTo", { name: g.name })} className="input py-1 text-xs" value="" disabled={pending}
                  onChange={(e) => e.target.value && run(() => assignGuest(weddingId, g.id, e.target.value))}>
                  <option value="">{t("assign")}</option>
                  {tableOptions}
                </select>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
