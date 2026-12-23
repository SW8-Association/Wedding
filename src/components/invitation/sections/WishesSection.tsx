"use client";

import { useState } from "react";
import { BLESSING_CHIPS } from "@/lib/khmer/ceremony-presets";
import { useInvitation } from "../InvitationContext";
import type { WishView } from "../types";
import { postJson } from "./postJson";
import { Notice, SectionShell, fieldClass, primaryBtnClass } from "./SectionShell";

export function WishesSection({ initialWishes }: { initialWishes: WishView[] }) {
  const { data, locale, guest, preview, t } = useInvitation();
  const [wishes, setWishes] = useState(initialWishes);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "pending" | "error" | "preview">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (preview) return setStatus("preview");
    setStatus("sending");
    try {
      const res = await postJson<{ wish: WishView; approved: boolean }>(`/api/public/${data.slug}/wishes`, {
        token: guest?.token ?? null,
        authorName: f.get("authorName"),
        message,
      });
      if (res.approved) setWishes((w) => [res.wish, ...w]);
      setMessage("");
      setStatus(res.approved ? "idle" : "pending");
    } catch {
      setStatus("error");
    }
  }

  return (
    <SectionShell id="wishes" title={t.wishesTitle}>
      <form onSubmit={onSubmit} className="space-y-3">
        <input name="authorName" required maxLength={80} aria-label={t.yourName} placeholder={t.yourName} defaultValue={guest?.fullName ?? ""} className={fieldClass} />
        <details className="blessing-list">
          <summary>{t.suggestions}</summary>
          {BLESSING_CHIPS.map((c, i) => (
            <button key={i} type="button" onClick={() => setMessage(c[locale])}
              title={c[locale]}
              className="font-body w-full border-b border-w-gold/40 py-3 text-left text-sm leading-[1.9] text-w-muted transition hover:bg-w-gold/10">
              {c[locale]}
            </button>
          ))}
        </details>
        <textarea required maxLength={500} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} aria-label={t.wishPlaceholder} placeholder={t.wishPlaceholder} className={fieldClass} />
        <div className="text-center">
          <button type="submit" disabled={status === "sending"} className={primaryBtnClass}>{status === "sending" ? t.sending : t.sendWish}</button>
        </div>
        {status === "pending" && <Notice>{t.wishPending}</Notice>}
        {status === "error" && <Notice>{t.error}</Notice>}
        {status === "preview" && <Notice>{t.previewNote}</Notice>}
      </form>
      <ul className="mt-6 max-h-[420px] space-y-3 overflow-y-auto pr-1" aria-live="polite">
        {wishes.length === 0 && <li className="font-body text-center text-sm text-w-muted">{t.noWishes}</li>}
        {wishes.map((w) => (
          <li key={w.id} className="border-b border-w-gold/40 py-4 text-center">
            <p className="font-body kh-prose text-sm text-w-ink">{w.message}</p>
            <p className="font-display mt-1 text-lg text-w-gold">— {w.authorName}</p>
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
