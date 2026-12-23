"use client";

/* eslint-disable @next/next/no-img-element -- user media may live on local disk or any R2/S3 host */
import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import QRCode from "qrcode";
import type { ThemeConfig } from "@/db/schema";
import { KbachFrameCorners } from "@/components/khmer-art/KbachCorner";
import { PhnhiTesDivider } from "@/components/khmer-art/PhnhiTesDivider";
import { themeToCssVars } from "@/lib/theme/tokens";
import type { WishView } from "./types";

const POLL_MS = 8000;
const SLIDE_MS = 9000;

/** Fullscreen banquet-hall projector wall: alternates approved blessings with gallery photos, polling for new wishes. */
export function LiveWall({ slug, theme, couple, photos, initialWishes, scanLabel }: {
  slug: string; theme: ThemeConfig; couple: string; photos: string[]; initialWishes: WishView[]; scanLabel: string;
}) {
  const [wishes, setWishes] = useState(initialWishes);
  const [i, setI] = useState(0);
  const [qr, setQr] = useState<string | null>(null);

  useEffect(() => {
    const poll = setInterval(async () => {
      const res = await fetch(`/api/public/${slug}/wishes`, { cache: "no-store" }).catch(() => null);
      if (res?.ok) setWishes(((await res.json()) as { wishes: WishView[] }).wishes);
    }, POLL_MS);
    const tick = setInterval(() => setI((n) => n + 1), SLIDE_MS);
    QRCode.toDataURL(`${window.location.origin}${window.location.pathname.replace(/\/live-wall$/, "")}#wishes`, { width: 220, margin: 1 }).then(setQr);
    return () => { clearInterval(poll); clearInterval(tick); };
  }, [slug]);

  // Interleave: wish, wish, photo, wish, wish, photo…
  const slides: ({ kind: "wish"; w: WishView } | { kind: "photo"; url: string })[] = [];
  wishes.forEach((w, n) => {
    slides.push({ kind: "wish", w });
    if (n % 2 === 1 && photos.length) slides.push({ kind: "photo", url: photos[Math.floor(n / 2) % photos.length] });
  });
  if (!slides.length) photos.forEach((url) => slides.push({ kind: "photo", url }));
  const slide = slides.length ? slides[i % slides.length] : null;

  return (
    <MotionConfig reducedMotion="user">
      <main style={themeToCssVars(theme)} className="relative flex h-screen flex-col overflow-hidden bg-w-bg text-w-ink">
        <KbachFrameCorners variant={theme.kbachStyle} size="w-32 h-32" />
        <header className="pt-10 text-center">
          <p className="font-display kh-heading text-5xl text-w-gold">{couple}</p>
          <PhnhiTesDivider className="mt-3 !w-96 !h-10" />
        </header>
        <div className="relative flex flex-1 items-center justify-center px-24">
          <AnimatePresence mode="wait">
            {slide?.kind === "wish" && (
              <motion.blockquote key={`w-${slide.w.id}`} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.9 }}
                className="max-w-5xl text-center">
                <p className={`font-body kh-prose leading-[1.9] ${slide.w.message.length > 200 ? "text-3xl" : slide.w.message.length > 90 ? "text-4xl" : "text-5xl"}`}>“{slide.w.message}”</p>
                <footer className="font-display mt-8 text-3xl text-w-gold">— {slide.w.authorName}</footer>
              </motion.blockquote>
            )}
            {slide?.kind === "photo" && (
              <motion.img key={`p-${slide.url}-${i}`} src={slide.url} alt="" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }}
                className="max-h-[62vh] rounded-xl border-4 border-w-gold object-contain shadow-2xl" />
            )}
          </AnimatePresence>
        </div>
        {qr && (
          <figure className="absolute right-10 bottom-10 rounded-xl bg-white p-3 text-center shadow-xl">
            <img src={qr} alt="" className="h-32 w-32" />
            <figcaption className="mt-1 max-w-32 text-xs text-stone-700">{scanLabel}</figcaption>
          </figure>
        )}
      </main>
    </MotionConfig>
  );
}
