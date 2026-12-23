import { readHomepage } from "@/server/homepage";
import type { InvitationData, Locale } from "@/components/invitation/types";
import { defaultSections } from "@/lib/khmer/ceremony-presets";
import { DEMO_DATE, DEMO_KHQR_ACCOUNTS, DEMO_MUSIC, DEMO_SLUG, demoContent } from "@/lib/demo-content";
import { THEME_PRESETS } from "@/lib/theme/presets";
import { LandingShowcase } from "./LandingShowcase";
import "./home.css";

export async function Home({locale, editor}: {locale: Locale; editor?: "preview" | "publish"}) {
  const { initial, defaults } = await readHomepage(locale);
  const data: InvitationData = {
    slug: DEMO_SLUG, weddingDate: DEMO_DATE, theme: THEME_PRESETS[initial.preset].theme,
    sections: defaultSections(), content: demoContent(), khqrAccounts: DEMO_KHQR_ACCOUNTS.slice(0,1),
    musicUrl: DEMO_MUSIC, musicTitle: "Demo melody",
  };
  return <LandingShowcase data={data} initial={initial} defaults={defaults} editor={editor} locale={locale} />;
}
