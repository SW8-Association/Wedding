import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitationRenderer } from "@/components/invitation/InvitationRenderer";
import { OpenTracker } from "@/components/invitation/OpenTracker";
import type { Locale } from "@/components/invitation/types";
import { formatGuestName } from "@/lib/khmer/honorifics";
import { formatSolarDate } from "@/lib/khmer/lunar-date";
import { getApprovedWishes, getInvitationGuest, getViewableWedding, toInvitationData } from "@/server/queries";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ g?: string | string[] }>;
};

const tokenOf = (g: string | string[] | undefined) => (typeof g === "string" ? g : undefined);

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const token = tokenOf((await searchParams).g);
  const w = await getViewableWedding(slug);
  if (!w) return {};
  const guest = await getInvitationGuest(w.id, token);
  const l = locale as Locale;
  const couple = `${w.content.groom.name[l] || w.content.groom.name.km} & ${w.content.bride.name[l] || w.content.bride.name.km}`;
  const date = formatSolarDate(w.weddingDate, l);
  const title = l === "km" ? `ធៀបការ ${couple}` : `Wedding of ${couple}`;
  const description = guest
    ? l === "km" ? `សូមគោរពអញ្ជើញ ${formatGuestName(guest.honorific, guest.fullName, l)} · ${date}` : `Dear ${formatGuestName(guest.honorific, guest.fullName, l)} · ${date}`
    : date;
  const og = `/api/og/${slug}?locale=${l}${guest ? `&g=${encodeURIComponent(guest.token)}` : ""}`;
  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: false }, // personal invitations should not be indexed
    openGraph: { title, description, type: "website", images: [{ url: og, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [og] },
  };
}

export default async function InvitationPage({ params, searchParams }: Props) {
  const { locale, slug } = await params;
  const token = tokenOf((await searchParams).g);
  const w = await getViewableWedding(slug);
  if (!w) notFound();
  const [guest, wishes] = await Promise.all([getInvitationGuest(w.id, token), getApprovedWishes(w.id)]);

  return (
    <>
      <InvitationRenderer data={toInvitationData(w)} locale={locale as Locale} guest={guest} wishes={wishes} />
      {guest && <OpenTracker slug={slug} token={guest.token} />}
    </>
  );
}
