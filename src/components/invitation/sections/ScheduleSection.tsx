"use client";

import { useState } from "react";
import { formatSolarDate } from "@/lib/khmer/lunar-date";
import { useInvitation } from "../InvitationContext";
import { SectionShell } from "./SectionShell";

export function ScheduleSection() {
  const { data, locale, t, bi, num } = useInvitation();
  const days = data.content.schedule;
  const [selected, setSelected] = useState<string>();
  const day = days.find(d => d.id === selected) ?? days.find(d => d.date === data.weddingDate) ?? days[0];
  if (!day) return null;
  return (
    <SectionShell id="schedule" title={t.scheduleTitle}>
      <div className="programme-days" role="group" aria-label={t.scheduleTitle}>
        {days.map(d => (
          <button key={d.id} type="button" aria-pressed={day.id === d.id} onClick={() => setSelected(d.id)}>
            <span className="block font-display text-lg">{bi(d.label)}</span>
            {formatSolarDate(d.date, locale)}
          </button>
        ))}
      </div>
      <ol aria-live="polite" className="divide-y divide-w-gold/30">
        {day.items.map((it, i) => (
          <li key={i} className="programme-row grid grid-cols-[4.25rem_1fr] gap-3 py-4">
            <time className="font-display text-lg text-w-gold tabular-nums">{num(it.time)}</time>
            <div>
              <p>{bi(it.title)}</p>
              {it.attire && bi(it.attire) && <p className="mt-1 text-sm text-w-muted">{t.attire} · {bi(it.attire)}</p>}
            </div>
          </li>
        ))}
      </ol>
    </SectionShell>
  );
}
