"use client";

import { WeddingFlight } from "@/components/khmer-art/WeddingFlight";
import { useInvitation } from "../InvitationContext";
import { SectionShell } from "./SectionShell";

export function StorySection() {
  const { data, t, bi, num } = useInvitation();
  const story = data.content.story;
  if (!story.length) return null;
  return (
    <SectionShell id="story" title={t.storyTitle}>
      <WeddingFlight className="story-flight" />
      <ol className="space-y-10 text-center">
        {story.map(m => (
          <li key={m.id}>
            {m.photoUrl && (
              <figure className="story-print mb-5 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element -- uploaded media */}
                <img src={m.photoUrl} alt="" loading="lazy" className="w-full" />
              </figure>
            )}
            <p className="font-display text-sm text-w-gold">{num(m.date)}</p>
            <h3 className="font-kh-display kh-heading text-xl text-w-ink">{bi(m.title)}</h3>
            <p className="font-body kh-prose text-sm text-w-muted">{bi(m.body)}</p>
          </li>
        ))}
      </ol>
    </SectionShell>
  );
}
