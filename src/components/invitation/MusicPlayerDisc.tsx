"use client";

import { Play, Pause } from "lucide-react";

export function MusicPlayerDisc({ playing, onToggle, label, title }: {
  playing: boolean; onToggle: () => void; label: string; title?: string | null;
}) {
  return (
    <button type="button" onClick={onToggle} aria-label={label} aria-pressed={playing} title={title ?? label} className="music-control">
      {playing ? <Pause size={17} /> : <Play size={17} />}
    </button>
  );
}
