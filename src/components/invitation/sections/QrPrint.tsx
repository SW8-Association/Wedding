"use client";

/* eslint-disable @next/next/no-img-element -- the QR is a local data URL or a bank upload */
import { useRef } from "react";
import { X } from "lucide-react";
import { useInvitation } from "../InvitationContext";

export function QrPrint({ url, label, onError }: { url: string; label: string; onError: () => void }) {
  const { t } = useInvitation();
  const modal = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="qr-print" aria-label={t.enlargeQr} aria-haspopup="dialog"
        onClick={() => modal.current?.showModal()}>
        <img src={url} alt={label} onError={onError} />
      </button>
      <dialog ref={modal} className="qr-view" aria-label={label} onClick={e => {
        if (e.target === modal.current) modal.current.close();
      }}>
        <button type="button" aria-label={t.close} onClick={() => modal.current?.close()}><X size={22} /></button>
        <img src={url} alt={label} />
      </dialog>
    </>
  );
}
