"use client";

/* eslint-disable @next/next/no-img-element -- user media may live on local disk or any R2/S3 host */
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useInvitation } from "../InvitationContext";
import { SectionShell } from "./SectionShell";

/** YouTube / Vimeo page URL -> privacy-friendly embed URL (null for anything else). */
export function toVideoEmbed(url?: string): string | null {
  if (!url) return null;
  const yt = /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/.exec(url);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = /vimeo\.com\/(?:video\/)?(\d+)/.exec(url);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

export function GallerySection() {
  const { data, t } = useInvitation();
  const photos = data.content.gallery;
  const video = toVideoEmbed(data.content.videoUrl);
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const viewing = open !== null && !!photos[open];
  useEffect(() => {
    if (!viewing) return;
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, [viewing]);

  const touchX = useRef<number | null>(null);

  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); setOpen(null); }
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  if (!photos.length && !video) return null;
  return (
    <SectionShell id="gallery" title={t.galleryTitle}>
      {video && (
        <div className="mb-5 aspect-video overflow-hidden rounded-lg border border-w-gold/40">
          <iframe src={video} title={t.galleryTitle} className="h-full w-full" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        </div>
      )}
      <div className="photo-album">
        {photos.map((p, i) => (
          <button key={p.id} type="button" onClick={() => setOpen(i)} className="block w-full overflow-hidden">
            <img src={p.url} alt={p.caption || `${t.photo} ${i + 1}`} loading="lazy" className="block h-auto w-full transition duration-500 hover:scale-105" />
          </button>
        ))}
      </div>

      {open !== null && photos[open] && (
        <dialog ref={dialog}
          onCancel={() => setOpen(null)}
          aria-modal="true"
          aria-label={t.galleryTitle}
          className="album-viewer"
          onClick={() => setOpen(null)}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <img src={photos[open].url} alt={photos[open].caption || `${t.photo} ${open + 1}`} className="max-h-[85vh] max-w-[92vw] object-contain" onClick={(e) => e.stopPropagation()} />
          <button type="button" aria-label={t.close} onClick={() => setOpen(null)} className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white"><X /></button>
          {photos.length > 1 && (
            <>
              <button type="button" aria-label={t.prev} onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-3 rounded-full bg-white/10 p-2 text-white"><ChevronLeft /></button>
              <button type="button" aria-label={t.next} onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-3 rounded-full bg-white/10 p-2 text-white"><ChevronRight /></button>
            </>
          )}
          {photos[open].caption && <p className="absolute bottom-6 text-sm text-white/80">{photos[open].caption}</p>}
        </dialog>
      )}
    </SectionShell>
  );
}
