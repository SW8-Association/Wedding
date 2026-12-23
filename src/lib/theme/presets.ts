import type { BilingualText, ThemeConfig } from "@/db/schema";

export interface ThemePreset {
  name: BilingualText;
  theme: ThemeConfig;
}

export const THEME_PRESETS: Record<ThemeConfig["presetId"], ThemePreset> = {
  "royal-khmer-gold": {
    name: { km: "មាសអង្គរ", en: "Angkor Gold" },
    theme: {
      presetId: "royal-khmer-gold",
      colors: { bg: "#F1E6D1", paper: "#FBF6EB", ink: "#38271D", muted: "#6E5C44", gold: "#AC8038", goldLight: "#D4AF5A", accent: "#681B29", btnBg: "#681B29", btnInk: "#FBF6EB" },
      fonts: { khmerDisplay: "Moul", khmerBody: "Noto Serif Khmer", latinDisplay: "Cormorant Garamond" },
      entranceStyle: "palace-doors",
      particleEffect: "gold-dust",
      kbachStyle: "angkor-classic",
      useKhmerNumerals: true,
    },
  },
  "crimson-silk": {
    name: { km: "សូត្រក្រហម", en: "Royal Crimson Silk" },
    theme: {
      presetId: "crimson-silk",
      colors: { bg: "#4A121F", paper: "#5D1728", ink: "#FBF3E4", muted: "#E2C9B0", gold: "#DFB656", goldLight: "#F3D88E", accent: "#8C233A", btnBg: "#DFB656", btnInk: "#4A121F" },
      fonts: { khmerDisplay: "Moul", khmerBody: "Suwannaphum", latinDisplay: "Cinzel" },
      entranceStyle: "palace-doors",
      particleEffect: "gold-dust",
      kbachStyle: "royal-filigree",
      useKhmerNumerals: true,
    },
  },
  "lotus-ivory": {
    name: { km: "ផ្កាឈូកស", en: "Sacred White Lotus" },
    theme: {
      presetId: "lotus-ivory",
      colors: { bg: "#F4F2EC", paper: "#FFFFFF", ink: "#2A2E2A", muted: "#5E655D", gold: "#A68446", goldLight: "#CDB27A", accent: "#6F826A", btnBg: "#506347", btnInk: "#FFFFFF" },
      fonts: { khmerDisplay: "Moulpali", khmerBody: "Noto Serif Khmer", latinDisplay: "Cormorant Garamond" },
      entranceStyle: "lotus-arch",
      particleEffect: "lotus-petals",
      kbachStyle: "minimal-lotus",
      useKhmerNumerals: true,
    },
  },
  "emerald-palace": {
    name: { km: "មរកតបុរាណ", en: "Heritage Emerald" },
    theme: {
      presetId: "emerald-palace",
      colors: { bg: "#0F2D25", paper: "#153A30", ink: "#F7F1E3", muted: "#C9D3C6", gold: "#D4AE55", goldLight: "#EBCF85", accent: "#24594A", btnBg: "#D4AE55", btnInk: "#0F2D25" },
      fonts: { khmerDisplay: "Moul", khmerBody: "Suwannaphum", latinDisplay: "Playfair Display" },
      entranceStyle: "silk-envelope",
      particleEffect: "gold-dust",
      kbachStyle: "royal-filigree",
      useKhmerNumerals: true,
    },
  },
  "blush-romduol": {
    name: { km: "រំដួលផ្កាឈូក", en: "Romduol Blossom" },
    theme: {
      presetId: "blush-romduol",
      colors: { bg: "#FDF4F6", paper: "#FFFFFF", ink: "#4A2332", muted: "#7A5563", gold: "#B8864B", goldLight: "#DDB98A", accent: "#C97A92", btnBg: "#8D415B", btnInk: "#FFFFFF" },
      fonts: { khmerDisplay: "Taprom", khmerBody: "Kantumruy Pro", latinDisplay: "Cormorant Garamond" },
      entranceStyle: "lotus-arch",
      particleEffect: "romduol-petals",
      kbachStyle: "minimal-lotus",
      useKhmerNumerals: true,
    },
  },
};

export const DEFAULT_THEME = THEME_PRESETS["royal-khmer-gold"].theme;
