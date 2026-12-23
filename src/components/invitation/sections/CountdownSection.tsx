"use client";

import { useEffect, useState } from "react";
import { CalendarPlus } from "lucide-react";
import { cambodiaDateTime, countdownParts } from "@/lib/khmer/lunar-date";
import { useInvitation } from "../InvitationContext";
import { SectionShell, ghostBtnClass } from "./SectionShell";

const utcStamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function CountdownSection() {
  const { data, t, bi, num } = useInvitation();
  const c = data.content;
  const start = cambodiaDateTime(data.weddingDate, c.receptionTime);
  const end = new Date(start.getTime() + 4 * 3600_000);
  const title = `${bi(c.groom.name)} & ${bi(c.bride.name)}`;
  const reception = c.venues.find((v) => v.kind === "reception") ?? c.venues[0];
  const location = reception ? `${bi(reception.name)}, ${bi(reception.address)}` : "";

  // null until mounted so server and client markup match
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const first = requestAnimationFrame(() => setNow(new Date()));
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => { cancelAnimationFrame(first); clearInterval(id); };
  }, []);
  const parts = now ? countdownParts(start, now) : null;

  const gcal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${utcStamp(start)}/${utcStamp(end)}&location=${encodeURIComponent(location)}`;

  function downloadIcs() {
    const esc = (s: string) => s.replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding//Theap Kar Digital//EN", "BEGIN:VEVENT",
      `UID:${data.slug}@wedding`, `DTSTAMP:${utcStamp(new Date())}`, `DTSTART:${utcStamp(start)}`, `DTEND:${utcStamp(end)}`,
      `SUMMARY:${esc(title)}`, `LOCATION:${esc(location)}`, "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${data.slug}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const cells: [keyof typeof t, number | undefined][] = [
    ["days", parts?.days], ["hours", parts?.hours], ["minutes", parts?.minutes], ["seconds", parts?.seconds],
  ];
  return (
    <SectionShell id="countdown" title={t.countdownTitle}>
      <div className="grid grid-cols-4 divide-x divide-w-gold/50" role="timer" aria-live="off">
        {cells.map(([k, v]) => (
          <div key={k} className="py-1 text-center">
            <div className="font-display text-3xl text-w-gold tabular-nums">{v === undefined ? "–" : num(String(v).padStart(2, "0"))}</div>
            <div className="font-body text-sm text-w-muted">{t[k]}</div>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <a href={gcal} target="_blank" rel="noopener noreferrer" className={ghostBtnClass}>
          <CalendarPlus className="h-3.5 w-3.5" /> {t.googleCalendar}
        </a>
        <button type="button" onClick={downloadIcs} className={ghostBtnClass}>
          <CalendarPlus className="h-3.5 w-3.5" /> {t.icsCalendar}
        </button>
      </div>
    </SectionShell>
  );
}
