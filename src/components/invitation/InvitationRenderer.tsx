"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Languages } from "lucide-react";
import type { SectionId } from "@/db/schema";
import { Link } from "@/i18n/navigation";
import { GateFace } from "./entrance/GateFace";
import { PetalDrift } from "@/components/khmer-art/WeddingFlight";
import { Lotus } from "@/components/khmer-art/Filigree";
import "./stationery.css";
import "./scroll.css";
import "./flight.css";
import { themeToCssVars } from "@/lib/theme/tokens";
import { InvitationProvider, makeInvitationCtx } from "./InvitationContext";
import { MusicPlayerDisc } from "./MusicPlayerDisc";
import { HeroSection } from "./sections/HeroSection";
import { ParentsSection } from "./sections/ParentsSection";
import { CountdownSection } from "./sections/CountdownSection";
import { StorySection } from "./sections/StorySection";
import { ScheduleSection } from "./sections/ScheduleSection";
import { VenuesSection } from "./sections/VenuesSection";
import { GallerySection } from "./sections/GallerySection";
import { RsvpSection } from "./sections/RsvpSection";
import { GiftsSection } from "./sections/GiftsSection";
import { WishesSection } from "./sections/WishesSection";
import { ClosingSection } from "./sections/ClosingSection";
import type { InvitationData, InvitationGuest, Locale, WishView } from "./types";


/**
 * The single invitation renderer used by the public /w/[slug] page, the dashboard live customizer
 * and the landing showcase — so previews can never drift from what guests see.
 * In preview mode nothing is POSTed and `position: fixed` layers are contained by the preview frame
 * (the frame sets `transform`, which makes it the containing block for fixed descendants).
 */
export function InvitationRenderer({
  data, locale, guest = null, wishes = [], preview = false, skipGate = false, onLocaleToggle,
}: {
  data: InvitationData;
  locale: Locale;
  guest?: InvitationGuest | null;
  wishes?: WishView[];
  preview?: boolean;
  skipGate?: boolean;
  onLocaleToggle?: () => void;
}) {
  const ctx = useMemo(() => makeInvitationCtx(data, locale, guest, preview), [data, locale, guest, preview]);
  const [gate, setGate] = useState<"closed" | "opening" | "open">(skipGate ? "open" : "closed");
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const theme = data.theme;
  const paper = useRef<HTMLElement>(null);
  const opened = useRef(false);
  useEffect(() => {
    if (gate === "open" && opened.current) paper.current?.focus({ preventScroll: true });
  }, [gate]);

  // Lock page scroll behind the gate on the real invitation only.
  useEffect(() => {
    if (preview || gate === "open") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [gate, preview]);

  function openGate(silent: boolean) {
    opened.current = true;
    setGate("opening");
    // Called synchronously inside the tap handler so iOS Safari / Chrome allow audio playback.
    if (!silent) audioRef.current?.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }

  function toggleMusic() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => {});
    else { a.pause(); setPlaying(false); }
  }

  const SECTIONS: Record<SectionId, React.ReactNode> = {
    hero: <HeroSection />,
    parents: <ParentsSection />,
    countdown: <CountdownSection />,
    story: <StorySection />,
    schedule: <ScheduleSection />,
    venues: <VenuesSection />,
    gallery: <GallerySection />,
    rsvp: <RsvpSection />,
    gifts: <GiftsSection />,
    wishes: <WishesSection initialWishes={wishes} />,
    closing: <ClosingSection />,
  };
  const other: Locale = locale === "km" ? "en" : "km";
  const language = onLocaleToggle ? (
    <button type="button" onClick={onLocaleToggle} className="locale-link"><Languages size={16} />{ctx.t.switchLanguage}</button>
  ) : !preview && (
    <Link href={`/w/${data.slug}${guest ? `?g=${encodeURIComponent(guest.token)}` : ""}`} locale={other} className="locale-link">
      <Languages size={16} />{ctx.t.switchLanguage}
    </Link>
  );

  return (
    <InvitationProvider value={ctx}>
      <div lang={locale} className="invitation" data-preset={theme.presetId} style={themeToCssVars(theme)}
        data-speed={theme.flightSpeed ?? "gentle"} data-qr={theme.qrFrame ?? "lotus"}>
        {gate !== "open" && <GateFace language={language} opening={gate === "opening"} onOpen={openGate} onDone={() => setGate("open")} />}
        {data.musicUrl && <audio ref={audioRef} src={data.musicUrl} loop preload="none" />}
        {gate !== "closed" && (
          <main className="letter" ref={paper} tabIndex={-1} inert={gate !== "open"}>
            <div className="letter-tools">
              {data.musicUrl && <MusicPlayerDisc playing={playing} onToggle={toggleMusic} label={ctx.t.toggleMusic} title={data.musicTitle} />}
              {language}
              <div className="reading-thread" aria-hidden>
                <svg viewBox="-28 -28 56 40" fill="currentColor"><Lotus /></svg>
              </div>
            </div>
            {data.sections.filter(s => s.enabled).map(s => <div key={s.id}>{SECTIONS[s.id]}</div>)}
          </main>
        )}
        <PetalDrift />
      </div>
    </InvitationProvider>
  );
}
