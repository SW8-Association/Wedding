"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";
import { hasReceptionPass } from "@/lib/rsvp-pass";
import { formatSolarDate } from "@/lib/khmer/lunar-date";
import { formatGuestName } from "@/lib/khmer/honorifics";
import { useInvitation } from "../InvitationContext";
import type { InvitationRsvp } from "../types";
import { postJson } from "./postJson";
import { QrPrint } from "./QrPrint";
import { Notice, SectionShell, fieldClass, ghostBtnClass, labelClass, primaryBtnClass } from "./SectionShell";

function ReceptionPass({ rsvp, name, onEdit }: { rsvp: InvitationRsvp; name: string; onEdit: () => void }) {
  const { data, t, num, locale } = useInvitation();
  const [qr, setQr] = useState<string | null>(null);
  useEffect(() => {
    if (!hasReceptionPass(rsvp) || !rsvp.qrPassCode) return;
    let active = true;
    QRCode.toDataURL(rsvp.qrPassCode, { width: 280, margin: 4, color: { dark: "#1C1917", light: "#FFFFFF" } })
      .then(url => { if (active) setQr(url); }).catch(() => { if (active) setQr(""); });
    return () => { active = false; };
  }, [rsvp]);

  if (!hasReceptionPass(rsvp) || !rsvp.qrPassCode) {
    return (
      <div className="text-center">
        <Notice>{rsvp.attendance === "declined" ? t.declinedThanks : rsvp.attendance === "maybe" ? t.tentativeThanks : t.morningThanks}</Notice>
        <button type="button" onClick={onEdit} className={`${ghostBtnClass} mt-4`}>{t.updateRsvp}</button>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-sm border-y border-w-gold py-5 text-center">
      <p className="font-kh-display kh-heading text-base text-w-gold">{t.passTitle}</p>
      <p className="font-body kh-prose text-sm text-w-ink">{name}</p>
      {qr === "" && <Notice>{t.qrError}</Notice>}
      <p>{formatSolarDate(data.weddingDate, locale)} · {num(data.content.receptionTime)}</p>
      {qr && <QrPrint url={qr} label={rsvp.qrPassCode} onError={() => setQr("")} />}
      <p className="font-display text-xs tracking-[0.2em] text-w-muted">{rsvp.qrPassCode}</p>
      <p className="font-body mt-1 text-sm text-w-ink">
        {t.partySize}: {num(rsvp.partySize)} · {t[rsvp.sessionChoice]}
      </p>
      <p className="font-body mt-2 text-xs text-w-muted">{t.passHint}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {qr && <a href={qr} download={`${data.slug}-pass-${rsvp.qrPassCode}.png`} className={ghostBtnClass}><Download className="h-3.5 w-3.5" /> {t.download}</a>}
        <button type="button" onClick={onEdit} className={ghostBtnClass}>{t.updateRsvp}</button>
      </div>
    </div>
  );
}

export function RsvpSection() {
  const { data, locale, guest, preview, t, num } = useInvitation();
  const [rsvp, setRsvp] = useState<InvitationRsvp | null>(guest?.rsvp ?? null);
  const [editing, setEditing] = useState(!guest?.rsvp);
  const [attendance, setAttendance] = useState<InvitationRsvp["attendance"]>(guest?.rsvp?.attendance ?? "attending");
  const [status, setStatus] = useState<"idle" | "sending" | "error" | "preview">("idle");
  const [name, setName] = useState(guest ? formatGuestName(guest.honorific, guest.fullName, locale) : "");
  const [receipt, setReceipt] = useState<string>();
  const [savedName, setSavedName] = useState(name);
  const max = guest?.maxPartySize ?? 10;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (preview) return setStatus("preview");
    const f = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      const res = await postJson<{ rsvp: InvitationRsvp; editReceipt?: string }>(`/api/public/${data.slug}/rsvp`, {
        token: guest?.token ?? null,
        editReceipt: receipt,
        responderName: name,
        attendance,
        partySize: attendance === "declined" ? 0 : Number(f.get("partySize")),
        sessionChoice: f.get("sessionChoice"),
        dietaryNote: f.get("dietaryNote") || null,
      });
      setReceipt(res.editReceipt);
      setSavedName(name);
      setRsvp(res.rsvp);
      setEditing(false);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  return (
    <SectionShell id="rsvp" title={t.rsvpTitle}>
      {rsvp && !editing ? (
        <ReceptionPass rsvp={rsvp} name={savedName} onEdit={() => setEditing(true)} />
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <p className="font-body kh-prose text-center text-sm text-w-muted">{t.rsvpIntro}</p>
          <p className="text-center font-display">{formatSolarDate(data.weddingDate, locale)}</p>
          <div>
            <label className={labelClass} htmlFor="rsvp-name">{t.yourName}</label>
            <input id="rsvp-name" required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
          </div>
          <fieldset className="attendance-options">
            <legend className="sr-only">{t.rsvpTitle}</legend>
            {(["attending", "maybe", "declined"] as const).map((a) => (
              <label key={a} className={`font-body cursor-pointer border px-2 py-2.5 text-center text-sm transition ${attendance === a ? "border-w-gold bg-w-btn-bg text-w-btn-ink" : "border-w-gold/40 text-w-ink"}`}>
                <input type="radio" name="attendance" value={a} checked={attendance === a} onChange={() => setAttendance(a)} className="sr-only" />
                {t[a]}
              </label>
            ))}
          </fieldset>
          {attendance !== "declined" && (
            <div className="rsvp-fields">
              <div>
                <label className={labelClass} htmlFor="rsvp-size">{t.partySize}</label>
                <select id="rsvp-size" name="partySize" defaultValue={rsvp?.partySize || Math.min(2, max)} className={fieldClass}>
                  {Array.from({ length: max }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{num(n)}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="rsvp-session">{t.session}</label>
                <select id="rsvp-session" name="sessionChoice" defaultValue={rsvp?.sessionChoice ?? "evening"} className={fieldClass}>
                  <option value="evening">{t.evening}</option>
                  <option value="morning">{t.morning}</option>
                  <option value="both">{t.both}</option>
                </select>
              </div>
            </div>
          )}
          {attendance === "declined" && <input type="hidden" name="sessionChoice" value="evening" />}
          <div>
            <label className={labelClass} htmlFor="rsvp-note">{t.dietary}</label>
            <textarea id="rsvp-note" name="dietaryNote" maxLength={500} rows={2} defaultValue={rsvp?.dietaryNote ?? ""} className={fieldClass} />
          </div>
          <div className="text-center">
            <button type="submit" disabled={status === "sending"} className={primaryBtnClass}>{status === "sending" ? t.sending : t.sendRsvp}</button>
          </div>
          {rsvp && <div className="text-center"><button type="button" className={ghostBtnClass} disabled={status === "sending"} onClick={() => {
            setName(savedName); setAttendance(rsvp.attendance); setStatus("idle"); setEditing(false);
          }}>{t.cancel}</button></div>}
          {status === "error" && <Notice>{t.error}</Notice>}
          {status === "preview" && <Notice>{t.previewNote}</Notice>}
        </form>
      )}
    </SectionShell>
  );
}
