"use client";

import { WeddingFlight } from "@/components/khmer-art/WeddingFlight";
import { VolumeX } from "lucide-react";
import { KbachFrameCorners } from "@/components/khmer-art/KbachCorner";
import { PhnhiTesDivider } from "@/components/khmer-art/PhnhiTesDivider";
import { RomduolCrest } from "@/components/khmer-art/RomduolCrest";
import { Lotus } from "@/components/khmer-art/Filigree";
import { formatGuestName } from "@/lib/khmer/honorifics";
import { formatSolarDate } from "@/lib/khmer/lunar-date";
import { useInvitation } from "../InvitationContext";

function Seal() {
  return (
    <svg className="foil-seal" viewBox="-50 -50 100 100" aria-hidden>
      <circle r="39" fill="none" stroke="currentColor" strokeWidth="1.4"/>
      <circle r="35" fill="none" stroke="currentColor" strokeWidth="2.8" strokeDasharray="1 3" />
      <g fill="currentColor" transform="translate(0 6) scale(1.05)"><Lotus /></g>
    </svg>
  );
}

export function GateFace({ opening, onOpen, onDone, language }: {
  opening: boolean; onOpen: (silent: boolean) => void; onDone: () => void; language: React.ReactNode;
}) {
  const { data, locale, guest, t, bi } = useInvitation();
  const { groom, bride } = data.content;
  const face = (
    <>
      <KbachFrameCorners variant={data.theme.kbachStyle} size="gate-ornament" />
      <div className="gate-language">{language}</div>
      <WeddingFlight><RomduolCrest className="gate-crest" initials={`${bi(groom.initial)}&${bi(bride.initial)}`} /></WeddingFlight>
      <div className="gate-titles">
        <p className="font-display">{t.weddingOf}</p>
        <h1 data-long={bi(groom.name).length + bi(bride.name).length > 20} className="couple-names font-display"><span>{bi(groom.name)}</span><i className="font-script">&amp;</i><span>{bi(bride.name)}</span></h1>
        <p className="gate-date">{formatSolarDate(data.weddingDate, locale)}</p>
      </div>
      <PhnhiTesDivider className="gate-divider" />
      <div className="gate-address">
        <p>{t.invite}</p>
        <p className="font-display">{guest ? formatGuestName(guest.honorific, guest.fullName, locale) : t.honouredGuest}</p>
      </div>
      <div className="gate-actions">
        <button className="open-seal font-display" onClick={() => onOpen(false)} disabled={opening}>
          <Seal />{t.openInvitation}
        </button>
        {data.musicUrl && <button className="silent-entry" onClick={() => onOpen(true)} disabled={opening}>
          <VolumeX size={16} aria-hidden />{t.silentEntry}
        </button>}
      </div>
    </>
  );

  return (
    <div className="gate-stage" data-opening={opening} data-style={data.theme.entranceStyle}>
      <div className="gate-paper" inert={opening} onAnimationEnd={e => {
        if (opening && e.target === e.currentTarget) onDone();
      }}>
        {face}
      </div>
      {/* Both leaves share one layout. Mount the clipped second half only during the fold. */}
      {opening && data.theme.entranceStyle === "palace-doors" && (
        <div className="gate-paper right-leaf" inert aria-hidden>{face}</div>
      )}
    </div>
  );
}
