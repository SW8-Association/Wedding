"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Clock, MapPin, Navigation } from "lucide-react";
import type { Venue } from "@/db/schema";
import { useInvitation } from "../InvitationContext";
import { SectionShell, ghostBtnClass } from "./SectionShell";

/** Accepts links like https://maps.google.com/?q=11.55,104.92 and returns "lat,lng" when present. */
function latLng(url: string): string | null {
  const m = /[?&](?:q|ll|query)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/.exec(url) ?? /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(url);
  return m ? `${m[1]},${m[2]}` : null;
}

function VenueCard({ v }: { v: Venue }) {
  const { t, bi, num } = useInvitation();
  const [qr, setQr] = useState<string | null>(null);
  const coords = latLng(v.mapsUrl);
  const query = coords ?? (v.address.en || v.address.km);
  const mapsUrl = v.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  const waze = coords ? `https://waze.com/ul?ll=${coords}&navigate=yes` : `https://waze.com/ul?q=${encodeURIComponent(query)}&navigate=yes`;

  useEffect(() => {
    QRCode.toDataURL(mapsUrl, { width: 160, margin: 4 }).then(setQr).catch(() => setQr(null));
  }, [mapsUrl]);

  return (
    <article id={`venue-${v.id}`} className="scroll-mt-14 overflow-hidden border-t border-w-gold/50">
      <iframe
        title={bi(v.name)}
        src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="h-44 w-full border-0 grayscale-[30%]"
      />
      <div className="py-4">
        <p className="font-body text-sm tracking-wide text-w-gold uppercase">{v.kind === "ceremony" ? t.ceremony : t.reception}</p>
        <h3 className="font-kh-display kh-heading text-base text-w-ink">{bi(v.name)}</h3>
        <p className="font-body kh-prose flex gap-1.5 text-sm text-w-muted"><MapPin className="mt-1.5 h-3.5 w-3.5 shrink-0" aria-hidden />{bi(v.address)}</p>
        <p className="font-body flex items-center gap-1.5 text-sm text-w-muted"><Clock className="h-3.5 w-3.5" aria-hidden />{num(v.time)}</p>
        <div className="mt-3 flex items-end justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={ghostBtnClass}><Navigation className="h-3.5 w-3.5" /> Google Maps</a>
            <a href={waze} target="_blank" rel="noopener noreferrer" className={ghostBtnClass}><Navigation className="h-3.5 w-3.5" /> Waze</a>
          </div>
          {qr && (
            <figure className="text-center">
              {/* eslint-disable-next-line @next/next/no-img-element -- generated data URL */}
              <img src={qr} alt={t.scanToNavigate} className="mx-auto w-24 max-w-none bg-white" />
              <figcaption className="font-body mt-0.5 text-xs text-w-muted">{t.scanToNavigate}</figcaption>
            </figure>
          )}
        </div>
      </div>
    </article>
  );
}

export function VenuesSection() {
  const { data, t } = useInvitation();
  if (!data.content.venues.length) return null;
  return (
    <SectionShell id="venues" title={t.venuesTitle}>
      <div className="space-y-5">
        {data.content.venues.map((v) => <VenueCard key={v.id} v={v} />)}
      </div>
    </SectionShell>
  );
}
