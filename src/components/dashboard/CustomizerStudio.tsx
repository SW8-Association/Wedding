"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import type { SectionOrderItem, ThemeConfig } from "@/db/schema";
import type { InvitationData, WishView } from "@/components/invitation/types";
import { DesignControls } from "./DesignControls";
import { saveDesign } from "@/server/actions/wedding";
import type { ActionResult } from "@/server/access";
import { LivePreview, SaveBar } from "./EditorChrome";

export function CustomizerStudio({ weddingId, initial, wishes }: { weddingId: string; initial: InvitationData; wishes: WishView[] }) {
  const t = useTranslations("dash.customize");
  const [theme, setTheme] = useState<ThemeConfig>(initial.theme);
  const [sections, setSections] = useState<SectionOrderItem[]>(initial.sections);
  const [saved, setSaved] = useState(JSON.stringify([initial.theme, initial.sections]));
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify([theme, sections]) !== saved;

  function save() {
    start(async () => {
      const r = await saveDesign(weddingId, theme, sections);
      setResult(r);
      if (r.ok) setSaved(JSON.stringify([theme, sections]));
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(340px,1fr)_auto]">
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">{t("title")}</h1>

        <DesignControls theme={theme} setTheme={setTheme} sections={sections} setSections={setSections} />
        <SaveBar dirty={dirty} pending={pending} result={result} onSave={save} />
      </div>
      <LivePreview data={{ ...initial, theme, sections }} wishes={wishes} replayKey={theme.entranceStyle} />
    </div>
  );
}
