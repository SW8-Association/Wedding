"use client";

/* eslint-disable @next/next/no-img-element -- uploaded media may be on any configured storage host */
import { useState } from "react";
import { RomduolCrest } from "@/components/khmer-art/RomduolCrest";
import { KbachFrameCorners } from "@/components/khmer-art/KbachCorner";
import { formatKhmerLunarDate, formatSolarDate } from "@/lib/khmer/lunar-date";
import { useInvitation } from "../InvitationContext";
import { SectionShell } from "./SectionShell";

export function HeroSection() {
  const { data, locale, t, bi, num } = useInvitation();
  const c = data.content;
  const groom = bi(c.groom.name), bride = bi(c.bride.name);
  const [failed, setFailed] = useState<string>();
  const venue = data.sections.some(s => s.id === "venues" && s.enabled)
    ? c.venues.find(v => v.kind === "reception") : undefined;
  const position = c.heroPosition ?? { x: 50, y: 50 };
  return (
    <SectionShell id="hero" className="text-center">
      <p lang="km" className="font-display kh-heading text-2xl text-w-gold">សិរីមង្គលមហាប្រសើរ</p>
      <figure className="portrait">
        {c.heroPhotoUrl && failed !== c.heroPhotoUrl ? (
          <img src={c.heroPhotoUrl} alt={`${groom} & ${bride}`} fetchPriority="high"
            style={{ objectPosition: `${position.x}% ${position.y}%` }} onError={() => setFailed(c.heroPhotoUrl)} />
        ) : (
          <RomduolCrest initials={`${bi(c.groom.initial)}&${bi(c.bride.initial)}`} className="w-1/2 text-w-gold" />
        )}
        <KbachFrameCorners variant={data.theme.kbachStyle} size="portrait-flourish" />
      </figure>
      <p className="text-w-muted">{t.weddingOf}</p>
      <h1 data-long={groom.length + bride.length > 20} className="couple-names font-display"><span>{groom}</span><i className="font-script text-w-gold">&amp;</i><span>{bride}</span></h1>
      <p className="mt-3 font-semibold">{formatSolarDate(data.weddingDate, locale)}</p>
      <p className="mx-auto mt-1 max-w-sm text-balance text-sm text-w-muted">
        {t.lunarLabel} <span lang="km">{formatKhmerLunarDate(data.weddingDate)}</span>
      </p>
      <div className="mt-5 border-y border-w-gold/50 py-3">
        <p className="font-display text-lg text-w-gold">{t.reception} · {num(c.receptionTime)}</p>
        {venue && <a className="inline-grid min-h-11 items-center underline underline-offset-4" href={`#venue-${venue.id}`}>{bi(venue.name)}</a>}
      </div>
    </SectionShell>
  );
}
