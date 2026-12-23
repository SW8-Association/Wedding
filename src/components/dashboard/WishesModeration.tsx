"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { Eye, EyeOff, MonitorPlay, Trash2 } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { deleteWish, setAutoApprove, setWishApproved } from "@/server/actions/operations";

export interface ModWish { id: string; authorName: string; message: string; approved: boolean; createdAt: string }

export function WishesModeration({ weddingId, slug, autoApprove, wishes }: { weddingId: string; slug: string; autoApprove: boolean; wishes: ModWish[] }) {
  const t = useTranslations("dash.wishes");
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (p: () => Promise<unknown>) => start(async () => { await p(); router.refresh(); });
  const pendingCount = wishes.filter((w) => !w.approved).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{t("title")} <span className="text-base font-normal text-muted">({wishes.length})</span></h1>
        <Link href={`/w/${slug}/live-wall`} target="_blank" className="btn-gold"><MonitorPlay className="h-4 w-4" />{t("openWall")}</Link>
      </div>
      <label className="card flex items-center gap-3 p-4 text-sm">
        <input type="checkbox" className="h-4 w-4 accent-gold" checked={autoApprove} disabled={pending} onChange={(e) => run(() => setAutoApprove(weddingId, e.target.checked))} />
        <span>{t("autoApprove")}<span className="block text-xs text-muted">{t("autoApproveHint")}</span></span>
      </label>
      {pendingCount > 0 && <p className="text-sm text-amber-800">{t("pending", { n: pendingCount })}</p>}
      <ul className="space-y-2">
        {wishes.map((w) => (
          <li key={w.id} className={`card flex items-start justify-between gap-3 p-4 ${w.approved ? "" : "border-amber-300 bg-amber-50/50"}`}>
            <div className="min-w-0">
              <p className="leading-[1.9] break-words">{w.message}</p>
              <p className="text-xs text-muted">— {w.authorName} · {new Date(w.createdAt).toLocaleString()}{!w.approved && <span className="ml-2 text-amber-800">{t("hidden")}</span>}</p>
            </div>
            <div className="flex shrink-0 gap-1">
              <button type="button" disabled={pending} onClick={() => run(() => setWishApproved(weddingId, w.id, !w.approved))} className="btn-ghost px-2 py-1 text-xs">
                {w.approved ? <><EyeOff className="h-3.5 w-3.5" />{t("hide")}</> : <><Eye className="h-3.5 w-3.5" />{t("approve")}</>}
              </button>
              <button type="button" aria-label={t("delete")} disabled={pending} onClick={() => confirm(t("confirmDelete")) && run(() => deleteWish(weddingId, w.id))} className="rounded p-1.5 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
            </div>
          </li>
        ))}
        {wishes.length === 0 && <li className="text-muted">{t("empty")}</li>}
      </ul>
    </div>
  );
}
