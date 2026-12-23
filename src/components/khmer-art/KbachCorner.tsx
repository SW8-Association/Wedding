import type { ThemeConfig } from "@/db/schema";
import { useGoldFoil } from "./GoldFoil";
import { Lotus, Vine } from "./Filigree";

const FLIP = { tl: "", tr: "scaleX(-1)", bl: "scaleY(-1)", br: "scale(-1,-1)" } as const;
type Variant = ThemeConfig["kbachStyle"];

export function KbachCorner({ position = "tl", variant, className }: {
  position?: keyof typeof FLIP; variant?: Variant; className?: string;
}) {
  const { fill, defs } = useGoldFoil();
  return (
    <svg viewBox="0 0 155 155" aria-hidden className={className} style={{ transform: FLIP[position] }}>
      <defs>{defs}</defs>
      <g fill={fill}>
        {["","matrix(0 1 1 0 0 0)"].map(tr => (
          <g key={tr} transform={tr}>
            <path d="M2 2H149L95 4H4V95Z" />
            <path d="M11 6H130L142 8L130 10H11L6 8Z" />
            <g transform="translate(12 12) scale(1.42 -1.08)"><Vine fine={variant === "minimal-lotus"} /></g>
            {variant !== "minimal-lotus" && <g transform="translate(44 42) rotate(-8) scale(.69 -.67)"><Vine /></g>}
            {variant === "royal-filigree" && <g transform="translate(96 38) rotate(29) scale(.54)"><Lotus /></g>}
            <path d="M10 11C66 87 123 36 150 14C116 46 58 84 10 11Z"/>
            {Array.from({ length: 7 }, (_,i) => <circle key={i} cx={109+i*5} cy={39-i*3} r={1.8-i*.14} />)}
          </g>
        ))}
        <g transform="translate(52 52) rotate(135) scale(1.23)"><Lotus /></g>
        <path d="M73 73Q83 76 89 89Q76 83 73 73Z" />
        <circle cx="7.8" cy="7.8" r="4" />
      </g>
    </svg>
  );
}

export function KbachFrameCorners({ variant, size = "w-16 h-16" }: { variant?: Variant; size?: string }) {
  return (Object.keys(FLIP) as (keyof typeof FLIP)[]).map(position =>
    <KbachCorner key={position} position={position} variant={variant}
      className={`pointer-events-none absolute ${position[0] === "t" ? "top-2" : "bottom-2"} ${position[1] === "l" ? "left-2" : "right-2"} ${size}`} />
  );
}
