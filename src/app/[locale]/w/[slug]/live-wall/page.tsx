import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LiveWall } from "@/components/invitation/LiveWall";
import { getApprovedWishes, getViewableWedding } from "@/server/queries";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function LiveWallPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const w = await getViewableWedding(slug);
  if (!w) notFound();
  const l = locale === "en" ? "en" : "km";
  const c = w.content;
  return (
    <LiveWall
      slug={w.slug}
      theme={w.themeConfig}
      couple={`${c.groom.name[l] || c.groom.name.km} & ${c.bride.name[l] || c.bride.name.km}`}
      photos={c.gallery.map((p) => p.url)}
      initialWishes={await getApprovedWishes(w.id, 100)}
      scanLabel={l === "km" ? "ស្កេនដើម្បីផ្ញើពរ" : "Scan to send your blessing"}
    />
  );
}
