import { describe, expect, it } from "vitest";
import { THEME_PRESET_IDS } from "@/db/schema";
import { themeSchema } from "@/lib/validators/wedding";
import { THEME_PRESETS } from "../presets";
import { themeToCssVars } from "../tokens";

const REQUIRED_VARS = [
  "--w-bg", "--w-paper", "--w-ink", "--w-muted", "--w-gold", "--w-gold-light", "--w-accent",
  "--w-btn-bg", "--w-btn-ink", "--w-kbach", "--w-font-kh-display", "--w-font-kh-body", "--w-font-en-display",
];

describe("theme presets", () => {
  it("defines all five Khmer heritage presets", () => {
    expect(Object.keys(THEME_PRESETS).sort()).toEqual([...THEME_PRESET_IDS].sort());
  });

  it.each(THEME_PRESET_IDS)("%s is a valid ThemeConfig and emits a complete CSS var map", (id) => {
    const theme = THEME_PRESETS[id].theme;
    expect(themeSchema.safeParse(theme).success).toBe(true);
    expect(theme.presetId).toBe(id);
    const vars = themeToCssVars(theme) as Record<string, string>;
    for (const v of REQUIRED_VARS) expect(vars[v], v).toBeTruthy();
    for (const v of REQUIRED_VARS.slice(0, 10)) expect(vars[v]).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(vars["--w-font-kh-body"]).toMatch(/^var\(--font-[a-z-]+\)$/);
  });

  it("maps multi-word font names to next/font CSS variable names", () => {
    const vars = themeToCssVars(THEME_PRESETS["royal-khmer-gold"].theme) as Record<string, string>;
    expect(vars["--w-font-kh-body"]).toBe("var(--font-noto-serif-khmer)");
    expect(vars["--w-font-en-display"]).toBe("var(--font-cormorant-garamond)");
  });
});
