import { z } from "zod";
import { THEME_PRESET_IDS } from "@/db/schema";

const short = z.string().trim().min(1).max(160);
const color = z.string().regex(/^#[\da-f]{6}$/i);

export const homepageSchema = z.object({
  brand: short,
  eyebrow: short,
  headline: short,
  sub: z.string().max(540),
  start: short,
  demo: short,
  photo: z.string().max(2000).refine(value => /^\/(?:demo|media)\//.test(value) || /^https:\/\//.test(value)),
  photoY: z.number().min(0).max(100),
  accent: color,
  paper: color,
  layout: z.enum(["right", "left"]),
  animated: z.boolean(),
  preset: z.enum(THEME_PRESET_IDS),
  features: z.array(z.object({
    id: z.number().int().min(0).max(5), title: short, body: z.string().max(300), visible: z.boolean(),
  })).length(6).refine(items => new Set(items.map(item => item.id)).size === 6),
});
export type Homepage = z.infer<typeof homepageSchema>;
