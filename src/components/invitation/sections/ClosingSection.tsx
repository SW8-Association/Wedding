"use client";

import { WeddingFlight } from "@/components/khmer-art/WeddingFlight";
import { RomduolCrest } from "@/components/khmer-art/RomduolCrest";
import { useInvitation } from "../InvitationContext";
import { SectionShell } from "./SectionShell";

export function ClosingSection() {
  const { data, t, bi } = useInvitation();
  const c = data.content;
  return (
    <SectionShell id="closing" title={t.closingTitle} className="pb-24 text-center">
      <p className="font-body kh-prose text-[15px] text-w-ink">{bi(c.closingText)}</p>
      <WeddingFlight className="mt-8"><RomduolCrest initials={`${bi(c.groom.initial)}&${bi(c.bride.initial)}`} className="closing-crest w-[40%] max-w-36" /></WeddingFlight>
      <p className="font-display kh-heading mt-3 text-xl text-w-gold">
        {bi(c.groom.name)} <span className="font-script">&amp;</span> {bi(c.bride.name)}
      </p>
    </SectionShell>
  );
}
