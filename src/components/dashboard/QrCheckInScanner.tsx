"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Camera, CameraOff, CheckCircle2, AlertTriangle, Search } from "lucide-react";
import { checkIn, checkInGuest, type CheckInResult } from "@/server/actions/operations";
import { QuickGiftForm } from "./ChongDaiLedger";

export interface CheckinGuest { id: string; name: string; table: string | null; checkedIn: boolean }

export function QrCheckInScanner({ weddingId, guests }: { weddingId: string; guests: CheckinGuest[] }) {
  const t = useTranslations("dash.checkin");
  const [result, setResult] = useState<CheckInResult | { ok: false; error: string } | null>(null);
  const [scanning, setScanning] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [code, setCode] = useState("");
  const [checked, setChecked] = useState(() => new Set(guests.filter((g) => g.checkedIn).map((g) => g.id)));
  const [pending, start] = useTransition();
  const scannerRef = useRef<import("html5-qrcode").Html5Qrcode | null>(null);
  const busy = useRef(false);

  const handle = (p: Promise<CheckInResult | { ok: false; error: string }>) => start(async () => {
    const r = await p;
    setResult(r);
    if (r.ok && r.guestId) setChecked((s) => new Set(s).add(r.guestId!));
    if (r.ok && "vibrate" in navigator) navigator.vibrate(80);
  });

  async function startCamera() {
    setCamError(null);
    const { Html5Qrcode } = await import("html5-qrcode"); // camera lib only loads on this page, on demand
    const scanner = new Html5Qrcode("qr-reader");
    scannerRef.current = scanner;
    try {
      await scanner.start({ facingMode: "environment" }, { fps: 10, qrbox: 240 }, (text) => {
        if (busy.current) return;
        busy.current = true;
        handle(checkIn(weddingId, text));
        setTimeout(() => { busy.current = false; }, 2500); // debounce repeated frames of the same pass
      }, undefined);
      setScanning(true);
    } catch (e) {
      setCamError((e as Error)?.message ?? String(e));
    }
  }

  async function stopCamera() {
    if (scannerRef.current?.isScanning) await scannerRef.current.stop();
    scannerRef.current?.clear();
    setScanning(false);
  }

  useEffect(() => () => { if (scannerRef.current?.isScanning) void scannerRef.current.stop(); }, []);

  const matches = q.trim() ? guests.filter((g) => g.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 12) : [];

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-xl font-semibold">{t("title")}</h1>

      <section className="card space-y-3">
        <div id="qr-reader" className={`mx-auto w-full max-w-sm overflow-hidden rounded-lg ${scanning ? "" : "hidden"}`} />
        <div className="flex flex-wrap gap-2">
          {scanning
            ? <button type="button" className="btn-ghost" onClick={stopCamera}><CameraOff className="h-4 w-4" />{t("stopCamera")}</button>
            : <button type="button" className="btn-gold" onClick={startCamera}><Camera className="h-4 w-4" />{t("startCamera")}</button>}
        </div>
        {camError && <p role="alert" className="text-xs text-red-700">{t("cameraError")}: {camError}</p>}
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (code.trim()) handle(checkIn(weddingId, code)); }}>
          <input aria-label={t("passCode")} placeholder={t("passCode")} value={code} onChange={(e) => setCode(e.target.value)} className="input font-mono uppercase" />
          <button type="submit" disabled={pending} className="btn-primary shrink-0">{t("checkIn")}</button>
        </form>
      </section>

      {result && (
        <section role="status" aria-live="assertive" className={`card space-y-3 ${result.ok ? (result.alreadyCheckedIn ? "border-amber-300 bg-amber-50/60" : "border-emerald-300 bg-emerald-50/60") : "border-red-300 bg-red-50/60"}`}>
          {result.ok ? (
            <>
              <div className="flex items-start gap-3">
                {result.alreadyCheckedIn ? <AlertTriangle className="h-8 w-8 shrink-0 text-amber-600" /> : <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-600" />}
                <div>
                  <p className="text-lg font-semibold">{result.name}</p>
                  <p className="text-sm">{result.alreadyCheckedIn ? t("already") : t("welcome")}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-lg bg-white p-3"><p className="text-xs text-muted">{t("table")}</p><p className="text-2xl font-bold">{result.table ?? "—"}</p></div>
                <div className="rounded-lg bg-white p-3"><p className="text-xs text-muted">{t("party")}</p><p className="text-2xl font-bold">{result.partySize}</p></div>
              </div>
              <div className="rounded-lg bg-white p-3">
                <p className="mb-2 text-sm font-medium">{t("quickGift")}</p>
                <QuickGiftForm key={result.name} weddingId={weddingId} guestId={result.guestId} defaultName={result.name} />
              </div>
            </>
          ) : (
            <p className="font-medium text-red-800">{t("notFound")}</p>
          )}
        </section>
      )}

      <section className="card space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold"><Search className="h-4 w-4" />{t("manual")}</h2>
        <input type="search" aria-label={t("searchGuest")} placeholder={t("searchGuest")} value={q} onChange={(e) => setQ(e.target.value)} className="input" />
        <ul className="divide-y divide-line">
          {matches.map((g) => (
            <li key={g.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span>{g.name} <span className="text-xs text-muted">{g.table ?? ""}</span></span>
              {checked.has(g.id)
                ? <span className="text-xs text-emerald-700">✓ {t("checkedIn")}</span>
                : <button type="button" disabled={pending} className="btn-ghost px-2.5 py-1 text-xs" onClick={() => handle(checkInGuest(weddingId, g.id))}>{t("checkIn")}</button>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
