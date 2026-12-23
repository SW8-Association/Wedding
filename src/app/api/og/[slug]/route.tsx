import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { formatGuestName } from "@/lib/khmer/honorifics";
import { formatSolarDate } from "@/lib/khmer/lunar-date";
import { getInvitationGuest, getViewableWedding } from "@/server/queries";

// Rendered with sharp/Pango (HarfBuzz) instead of next/og: satori does not shape Khmer, so
// subscript consonants (ជើង) and pre-base vowels (ថ្ងៃ) come out broken in its output.
const W = 1200, H = 630;
const FONT_DIR = path.join(tmpdir(), "wedding-og-fonts");
const fontFiles = new Map<string, Promise<string | null>>();

/** Download a full TTF from Google Fonts once and cache it on disk (Pango needs a file path). */
function fontFile(family: string): Promise<string | null> {
  if (!fontFiles.has(family)) {
    fontFiles.set(family, (async () => {
      const file = path.join(FONT_DIR, `${family.replace(/\s+/g, "-")}.ttf`);
      try {
        await readFile(file);
        return file;
      } catch {}
      try {
        const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}`)).text();
        const url = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/.exec(css)?.[1];
        if (!url) return null;
        await mkdir(FONT_DIR, { recursive: true });
        await writeFile(file, Buffer.from(await (await fetch(url)).arrayBuffer()));
        return file;
      } catch {
        fontFiles.delete(family); // offline: retry next request, render with the system font now
        return null;
      }
    })());
  }
  return fontFiles.get(family)!;
}

const escapeMarkup = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function textLayer(text: string, family: string, size: number, color: string, file: string | null) {
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}">${escapeMarkup(text)}</span>`,
      font: `${family} ${size}`,
      ...(file ? { fontfile: file } : {}),
      width: W - 160,
      align: "centre",
      wrap: "word",
      rgba: true,
    },
  }).png().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/** Dynamic 1200×630 Telegram / Facebook card, personalised with the guest's honorific & name. */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const url = new URL(req.url);
  const locale = url.searchParams.get("locale") === "en" ? "en" : "km";
  const w = await getViewableWedding(slug);
  if (!w) return new Response("Not found", { status: 404 });
  const guest = await getInvitationGuest(w.id, url.searchParams.get("g") ?? undefined);
  const c = w.themeConfig.colors;
  const couple = `${w.content.groom.name[locale] || w.content.groom.name.km}  &  ${w.content.bride.name[locale] || w.content.bride.name.km}`;
  const guestName = guest ? formatGuestName(guest.honorific, guest.fullName, locale) : locale === "km" ? "ភ្ញៀវកិត្តិយស" : "Our Honoured Guest";

  const [display, body] = await Promise.all([fontFile("Moul"), fontFile("Kantumruy Pro")]);
  const lines = await Promise.all([
    textLayer(locale === "km" ? "សិរីមង្គលអាពាហ៍ពិពាហ៍" : "The Wedding Celebration of", "Moul", 30, c.gold, display),
    textLayer(couple, "Moul", 62, c.ink, display),
    textLayer(locale === "km" ? "សូមគោរពអញ្ជើញ" : "Cordially inviting", "Kantumruy Pro", 30, c.muted, body),
    textLayer(guestName, "Moul", 50, c.gold, display),
    textLayer(formatSolarDate(w.weddingDate, locale), "Kantumruy Pro", 30, c.ink, body),
  ]);
  const gaps = [6, 36, 4, 8, 0]; // gap after each line; the gold rule sits in the 36px gap
  const total = lines.reduce((s, l, i) => s + l.height + gaps[i], 0);
  let top = Math.round((H - total) / 2);
  const ruleY = top + lines[0].height + gaps[0] + lines[1].height + 16;
  const overlays = lines.map((l, i) => {
    const o = { input: l.data, top, left: Math.round((W - l.width) / 2) };
    top += l.height + gaps[i];
    return o;
  });

  const frame = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="${c.bg}"/>
    <rect x="28" y="28" width="${W - 56}" height="${H - 56}" fill="${c.paper}" stroke="${c.gold}" stroke-width="4"/>
    <rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="${c.gold}" stroke-width="1"/>
    <line x1="${W / 2 - 190}" y1="${ruleY}" x2="${W / 2 + 190}" y2="${ruleY}" stroke="${c.gold}" stroke-width="2"/>
    <path d="M${W / 2} ${ruleY - 9}l9 9-9 9-9-9z" fill="${c.gold}"/>
  </svg>`;
  const png = await sharp(Buffer.from(frame)).composite(overlays).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600" } });
}
