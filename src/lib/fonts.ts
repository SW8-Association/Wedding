import {
  Cinzel, Cormorant_Garamond, Great_Vibes, Kantumruy_Pro, Moul, Moulpali, Noto_Serif_Khmer, Playfair_Display, Suwannaphum, Taprom,
} from "next/font/google";

// Variable names match themeToCssVars(): `var(--font-${name.toLowerCase().replace(/\s+/g, "-")})`.
// Only the dashboard/UI font is preloaded; theme fonts download on first use.
const moul = Moul({ weight: "400", subsets: ["khmer"], display: "swap", variable: "--font-moul", preload: false });
const moulpali = Moulpali({ weight: "400", subsets: ["khmer"], display: "swap", variable: "--font-moulpali", preload: false });
const taprom = Taprom({ weight: "400", subsets: ["khmer"], display: "swap", variable: "--font-taprom", preload: false });
const notoSerifKhmer = Noto_Serif_Khmer({ subsets: ["khmer"], display: "swap", variable: "--font-noto-serif-khmer", preload: false });
const suwannaphum = Suwannaphum({ weight: ["400", "700"], subsets: ["khmer"], display: "swap", variable: "--font-suwannaphum", preload: false });
const kantumruyPro = Kantumruy_Pro({ subsets: ["khmer", "latin"], display: "swap", variable: "--font-kantumruy-pro" });
const cormorant = Cormorant_Garamond({ weight: ["400", "500", "600", "700"], subsets: ["latin"], display: "swap", variable: "--font-cormorant-garamond", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], display: "swap", variable: "--font-playfair-display", preload: false });
const cinzel = Cinzel({ subsets: ["latin"], display: "swap", variable: "--font-cinzel", preload: false });
const greatVibes = Great_Vibes({ weight: "400", subsets: ["latin"], display: "swap", variable: "--font-great-vibes", preload: false });

export const fontVariables = [
  moul, moulpali, taprom, notoSerifKhmer, suwannaphum, kantumruyPro, cormorant, playfair, cinzel, greatVibes,
].map((f) => f.variable).join(" ");
