import { z } from "zod";
import {
  ENTRANCE_STYLES, KBACH_STYLES, KHMER_BODY_FONTS, KHMER_DISPLAY_FONTS, LATIN_DISPLAY_FONTS,
  PARTICLE_EFFECTS, SECTION_IDS, THEME_PRESET_IDS,
} from "@/db/schema";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Expected #RRGGBB");
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");
const hhmm = z.string().regex(/^\d{2}:\d{2}$/, "Expected HH:MM");
const bi = (max = 2000) => z.object({ km: z.string().max(max), en: z.string().max(max) });
// Only same-origin uploads or https URLs — never javascript:/data: in stored content.
const mediaUrl = z.string().max(2000).refine((v) => v === "" || v.startsWith("/") || /^https:\/\//.test(v), "Must be https:// or a local /path");

export const themeSchema = z.object({
  presetId: z.enum(THEME_PRESET_IDS),
  colors: z.object({
    bg: hex, paper: hex, ink: hex, muted: hex, gold: hex, goldLight: hex, accent: hex, btnBg: hex, btnInk: hex,
  }),
  fonts: z.object({
    khmerDisplay: z.enum(KHMER_DISPLAY_FONTS),
    khmerBody: z.enum(KHMER_BODY_FONTS),
    latinDisplay: z.enum(LATIN_DISPLAY_FONTS),
  }),
  entranceStyle: z.enum(ENTRANCE_STYLES),
  particleEffect: z.enum(PARTICLE_EFFECTS),
  birdFlight: z.enum(["pair", "solo", "none"]).optional(),
  flightSpeed: z.enum(["gentle", "brisk"]).optional(),
  flowerDensity: z.enum(["light", "full"]).optional(),
  qrFrame: z.enum(["lotus", "plain"]).optional(),
  kbachStyle: z.enum(KBACH_STYLES),
  useKhmerNumerals: z.boolean(),
});

export const sectionsSchema = z
  .array(z.object({ id: z.enum(SECTION_IDS), enabled: z.boolean() }))
  .refine((s) => new Set(s.map((x) => x.id)).size === s.length, "Duplicate section");

const pair = z.object({ father: bi(200), mother: bi(200) });

export const contentSchema = z.object({
  groom: z.object({ name: bi(120), initial: bi(4) }),
  bride: z.object({ name: bi(120), initial: bi(4) }),
  groomParents: pair,
  brideParents: pair,
  invitationText: bi(),
  closingText: bi(),
  receptionTime: hhmm,
  heroPhotoUrl: mediaUrl.optional(),
  heroPosition: z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) }).optional(),
  story: z.array(z.object({ id: z.string(), date: z.string().max(40), title: bi(200), body: bi(), photoUrl: mediaUrl.optional() })).max(20),
  schedule: z.array(z.object({
    id: z.string(),
    label: bi(60),
    date: isoDate,
    items: z.array(z.object({ time: hhmm, title: bi(200), attire: bi(120).optional() })).max(30),
  })).max(5),
  venues: z.array(z.object({
    id: z.string(),
    kind: z.enum(["ceremony", "reception"]),
    name: bi(200),
    address: bi(400),
    time: hhmm,
    mapsUrl: z.string().max(2000).refine((v) => v === "" || /^https:\/\//.test(v), "Must be https://"),
  })).max(6),
  gallery: z.array(z.object({ id: z.string(), url: mediaUrl, caption: z.string().max(200).optional() })).max(60),
  videoUrl: z.string().max(500).refine((v) => v === "" || /^https:\/\//.test(v), "Must be https://").optional(),
});

export const khqrAccountsSchema = z.array(z.object({
  id: z.string(),
  label: z.string().min(1).max(80),
  currency: z.enum(["USD", "KHR"]),
  mode: z.enum(["static_image", "emvco_dynamic"]),
  staticQrImageUrl: mediaUrl.optional(),
  bakongAccountId: z.string().max(32).optional(),
  merchantName: z.string().max(25).optional(),
  merchantCity: z.string().max(15).optional(),
  accountNumber: z.string().max(40).optional(),
})).max(6);

export const slugSchema = z.string().min(3).max(60).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase letters, numbers and dashes only");

export const weddingSettingsSchema = z.object({
  slug: slugSchema,
  weddingDate: isoDate,
  status: z.enum(["draft", "published", "archived"]),
  primaryLocale: z.enum(["km", "en"]),
  musicUrl: mediaUrl.nullable(),
  musicTitle: z.string().max(120).nullable(),
  autoApproveWishes: z.boolean(),
});

export const createWeddingSchema = z.object({
  slug: slugSchema,
  weddingDate: isoDate,
  groomKm: z.string().max(120),
  groomEn: z.string().max(120),
  brideKm: z.string().max(120),
  brideEn: z.string().max(120),
});

/** Only the couple's text and design choices may cross from the public sample. */
export const sampleDesignSchema = z.object({
  theme: themeSchema,
  sections: sectionsSchema.refine(items => items.length === SECTION_IDS.length && items.some(item => item.enabled)),
  names: createWeddingSchema.pick({ groomKm: true, groomEn: true, brideKm: true, brideEn: true }),
  date: z.union([isoDate, z.literal("")]),
});
export type SampleDesign = z.infer<typeof sampleDesignSchema>;
