"use client";

/* eslint-disable @next/next/no-img-element -- user media may live on local disk or any R2/S3 host */
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, Star, Trash2, Upload } from "lucide-react";
import type { GalleryPhoto } from "@/db/schema";
import type { InvitationData } from "@/components/invitation/types";
import { saveMedia } from "@/server/actions/wedding";
import type { ActionResult } from "@/server/access";
import { LivePreview, Panel, SaveBar } from "./EditorChrome";
import { uploadFile } from "./upload";

export function MediaManager({ weddingId, initial }: { weddingId: string; initial: InvitationData }) {
  const t = useTranslations("dash.gallery");
  const pick = (d: InvitationData) => ({
    heroPosition: d.content.heroPosition ?? { x: 50, y: 50 },
    gallery: d.content.gallery, heroPhotoUrl: d.content.heroPhotoUrl ?? "", videoUrl: d.content.videoUrl ?? "",
    musicUrl: d.musicUrl, musicTitle: d.musicTitle,
  });
  const [media, setMedia] = useState(pick(initial));
  const [saved, setSaved] = useState(JSON.stringify(pick(initial)));
  const [result, setResult] = useState<ActionResult | null>(null);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(media) !== saved;

  const setGallery = (fn: (g: GalleryPhoto[]) => GalleryPhoto[]) => setMedia((m) => ({ ...m, gallery: fn(m.gallery) }));

  async function addPhotos(files: FileList | null) {
    if (!files) return;
    setError(null);
    for (const f of Array.from(files)) {
      setUploading((n) => n + 1);
      try {
        const url = await uploadFile(f);
        setGallery((g) => [...g, { id: Math.random().toString(36).slice(2, 10), url, caption: "" }]);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setUploading((n) => n - 1);
      }
    }
  }

  function save() {
    start(async () => {
      const r = await saveMedia(weddingId, media);
      setResult(r);
      if (r.ok) setSaved(JSON.stringify(media));
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(340px,1fr)_auto]">
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">{t("title")}</h1>

        <Panel title={t("photos")} actions={
          <label className="btn-gold cursor-pointer px-3 py-1.5 text-xs">
            <Upload className="h-3.5 w-3.5" />{uploading ? t("uploading", { n: uploading }) : t("upload")}
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { void addPhotos(e.target.files); e.target.value = ""; }} />
          </label>
        }>
          <p className="text-xs text-muted">{t("photosHint")}</p>
          {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {media.gallery.map((p, i) => (
              <li key={p.id} className={`overflow-hidden rounded-lg border bg-white ${media.heroPhotoUrl === p.url ? "border-gold ring-2 ring-gold/30" : "border-line"}`}>
                <img src={p.url} alt={p.caption ?? ""} className="aspect-square w-full object-cover" />
                <div className="space-y-1.5 p-2">
                  <input aria-label={t("caption")} placeholder={t("caption")} value={p.caption ?? ""} onChange={(e) => setGallery((g) => g.map((x) => (x.id === p.id ? { ...x, caption: e.target.value } : x)))} className="input px-2 py-1 text-xs" />
                  <div className="flex justify-between">
                    <button type="button" aria-label={t("moveLeft")} disabled={i === 0} onClick={() => setGallery((g) => { const n = [...g]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n; })} className="rounded p-1 hover:bg-gold-soft disabled:opacity-30"><ArrowLeft className="h-3.5 w-3.5" /></button>
                    <button type="button" aria-label={t("setHero")} aria-pressed={media.heroPhotoUrl === p.url} onClick={() => setMedia((m) => ({ ...m, heroPhotoUrl: p.url, heroPosition: { x: 50, y: 50 } }))} className="rounded p-1 text-gold hover:bg-gold-soft"><Star className={`h-3.5 w-3.5 ${media.heroPhotoUrl === p.url ? "fill-gold" : ""}`} /></button>
                    <button type="button" aria-label={t("remove")} onClick={() => setMedia(m => ({ ...m, gallery: m.gallery.filter(x => x.id !== p.id), heroPhotoUrl: m.heroPhotoUrl === p.url ? "" : m.heroPhotoUrl }))} className="rounded p-1 text-red-700 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></button>
                    <button type="button" aria-label={t("moveRight")} disabled={i === media.gallery.length - 1} onClick={() => setGallery((g) => { const n = [...g]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; return n; })} className="rounded p-1 hover:bg-gold-soft disabled:opacity-30"><ArrowRight className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {media.heroPhotoUrl && (
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold">{t("position")}</legend>
              {(["x", "y"] as const).map(axis => (
                <label key={axis} className="flex items-center justify-between gap-4 text-sm">
                  {t(axis)}
                  <input type="range" className="min-h-11" min={0} max={100} value={media.heroPosition[axis]}
                    onChange={e => {
                      const n = e.currentTarget.valueAsNumber;
                      setMedia(m => ({ ...m, heroPosition: { ...m.heroPosition, [axis]: n } }));
                    }} />
                </label>
              ))}
            </fieldset>
          )}
        </Panel>

        <Panel title={t("video")}>
          <input aria-label={t("video")} placeholder="https://www.youtube.com/watch?v=…" className="input" value={media.videoUrl} onChange={(e) => setMedia((m) => ({ ...m, videoUrl: e.target.value }))} />
        </Panel>

        <Panel title={t("music")}>
          <p className="text-xs text-muted">{t("musicHint")}</p>
          <div className="flex flex-wrap items-center gap-2">
            <label className="btn-ghost cursor-pointer text-xs">
              <Upload className="h-3.5 w-3.5" />{t("uploadAudio")}
              <input type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,audio/ogg" className="sr-only" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try { const url = await uploadFile(f); setMedia((m) => ({ ...m, musicUrl: url, musicTitle: m.musicTitle || f.name.replace(/\.\w+$/, "") })); }
                catch (err) { setError((err as Error).message); }
              }} />
            </label>
            {media.musicUrl && <button type="button" className="btn-danger text-xs" onClick={() => setMedia((m) => ({ ...m, musicUrl: null }))}><Trash2 className="h-3.5 w-3.5" />{t("removeAudio")}</button>}
          </div>
          {media.musicUrl && <audio controls src={media.musicUrl} className="w-full" />}
          <input aria-label={t("musicTitle")} placeholder={t("musicTitle")} className="input" value={media.musicTitle ?? ""} onChange={(e) => setMedia((m) => ({ ...m, musicTitle: e.target.value || null }))} />
        </Panel>

        <SaveBar dirty={dirty} pending={pending || uploading > 0} result={result} onSave={save} />
      </div>
      <LivePreview data={{
        ...initial,
        musicUrl: media.musicUrl,
        musicTitle: media.musicTitle,
        content: { ...initial.content, gallery: media.gallery, heroPosition: media.heroPosition, heroPhotoUrl: media.heroPhotoUrl || undefined, videoUrl: media.videoUrl },
      }} />
    </div>
  );
}
