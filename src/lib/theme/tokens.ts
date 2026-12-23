import type { CSSProperties } from "react";
import type { ThemeConfig } from "@/db/schema";
import { DEFAULT_THEME, THEME_PRESETS } from "./presets";

const fontVar = (name: string) => `var(--font-${name.toLowerCase().replace(/\s+/g, "-")})`;

function luminance(hex: string) {
  const [r, g, b] = [1,3,5].map(i => {
    const v = parseInt(hex.slice(i, i+2), 16) / 255;
    return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
  });
  return .2126*r + .7152*g + .0722*b;
}

/** Preserve the selected hue, moving toward dark ink or white only as far as needed. */
export function readable(fg: string, bg: string) {
  const paper = luminance(bg);
  const goal = paper > .179 ? 0 : 255;
  for (let n = 0; n <= 100; n++) {
    const color = n === 0 ? fg : "#" + [1,3,5].map(i => {
      const v = parseInt(fg.slice(i,i+2),16);
      return Math.round(v + (goal-v) * n/100).toString(16).padStart(2,"0");
    }).join("");
    const ink = luminance(color);
    if ((Math.max(paper,ink) + .05) / (Math.min(paper,ink) + .05) >= 4.5) return color;
  }
  return fg;
}

export function themeToCssVars(theme: ThemeConfig): CSSProperties {
  // Only replace the factory palette saved by older versions. A custom palette stays intact.
  const original = { bg: "#F7F1E4", paper: "#FFFDF8", ink: "#3B2D1B", muted: "#6E5C44", gold: "#9A7224", goldLight: "#D4AF5A", accent: "#8C233A", btnBg: "#9A7224", btnInk: "#FFFDF8" };
  const originalGold = theme.presetId === "royal-khmer-gold" &&
    (Object.keys(original) as (keyof typeof original)[]).every(key => original[key] === theme.colors[key]);
  const c = originalGold ? DEFAULT_THEME.colors : theme.colors;
  const customCover = c.accent !== THEME_PRESETS[theme.presetId].theme.colors.accent;
  return {
    ...(customCover ? {
      "--custom-cover": c.accent,
      "--custom-cover-ink": readable(c.paper, c.accent),
      "--custom-highlight": readable(c.goldLight, c.accent),
    } : {}),
    "--w-type-gold": readable(c.gold, c.paper),
    "--w-bg": c.bg,
    "--w-paper": c.paper,
    "--w-ink": readable(c.ink,c.paper),
    "--w-muted": readable(c.muted,c.paper),
    "--w-gold": c.gold,
    "--w-gold-light": c.goldLight,
    "--w-accent": c.accent,
    "--w-btn-bg": c.btnBg,
    "--w-btn-ink": readable(c.btnInk,c.btnBg),
    "--w-kbach": c.gold,
    "--w-font-kh-display": fontVar(theme.fonts.khmerDisplay),
    "--w-font-kh-body": fontVar(theme.fonts.khmerBody),
    "--w-font-en-display": fontVar(theme.fonts.latinDisplay),
  } as CSSProperties;
}
