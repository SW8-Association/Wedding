"use client";

import type { PersonPair } from "@/db/schema";
import { useInvitation } from "../InvitationContext";
import { SectionShell } from "./SectionShell";

function ParentColumn({ title, pair }: { title: string; pair: PersonPair }) {
  const { bi } = useInvitation();
  if (!bi(pair.father) && !bi(pair.mother)) return null;
  return (
    <div className="text-center">
      <p className="font-body mb-2 text-sm tracking-wide text-w-muted">{title}</p>
      <p className="font-body kh-prose text-base text-w-ink">{bi(pair.father)}</p>
      <p className="font-body kh-prose text-base text-w-ink">{bi(pair.mother)}</p>
    </div>
  );
}

export function ParentsSection() {
  const { data, t, bi } = useInvitation();
  const c = data.content;
  return (
    <SectionShell id="parents">
      <div className="family-columns">
        <ParentColumn title={t.groomParents} pair={c.groomParents} />
        <ParentColumn title={t.brideParents} pair={c.brideParents} />
      </div>
      <p className="font-body kh-prose mt-6 text-center text-base text-w-ink">{bi(c.invitationText)}</p>
      <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
        <div>
          <p className="font-body text-sm text-w-muted">{t.groomLabel}</p>
          <p className="font-kh-display kh-heading text-lg text-w-gold">{bi(c.groom.name)}</p>
        </div>
        <span className="font-script text-3xl text-w-gold">&amp;</span>
        <div>
          <p className="font-body text-sm text-w-muted">{t.brideLabel}</p>
          <p className="font-kh-display kh-heading text-lg text-w-gold">{bi(c.bride.name)}</p>
        </div>
      </div>
    </SectionShell>
  );
}
