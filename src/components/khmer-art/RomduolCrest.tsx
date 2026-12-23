import { useGoldFoil } from "./GoldFoil";
import { Lotus, Vine } from "./Filigree";

export function RomduolCrest({ initials, className = "" }: { initials: string; className?: string }) {
  const { fill, defs } = useGoldFoil();
  const [a,b] = initials.split("&");
  return (
    <svg viewBox="-102 -94 204 188" aria-hidden className={className}>
      <defs>{defs}</defs>
      <g fill={fill}>
        <g transform="translate(0 -65)"><Lotus /></g>
        {[-1,1].map(s => <g key={s} transform={`scale(${s} 1)`}>
          <path d="M0-56C19-41 52-49 53-14C53 4 44 12 55 31C37 52 18 43 0 62C14 41 37 48 52 30C42 13 51 2 51-14C50-46 16-40 0-56Z"/>
          <path d="M0-50C21-35 52-43 45-5Q40 18 46 29C29 44 21 35 0 53" fill="none" stroke={fill} strokeWidth=".9"/>
          <g transform="translate(14 -52) rotate(39) scale(.83 .8)"><Vine /></g>
          <g transform="translate(13 57) rotate(-39) scale(.87 -.91)"><Vine /></g>
          <g transform="translate(63 12) rotate(-73) scale(.47 .47)"><Vine /></g>
          <g transform="translate(82 3) rotate(90) scale(.67)"><Lotus /></g>
          <path d="M5 63Q31 57 59 40Q50 56 28 60Q20 69 5 63Z"/>
        </g>)}
        <g transform="translate(0 67) rotate(180) scale(.82)"><Lotus /></g>
      </g>
      <g fill="currentColor" className="font-display" fontSize={Math.max(a.length,b?.length ?? 0) > 2 ? 21 : 34} textAnchor="middle">
        <text x="-16" y="1">{a}</text><text x="16" y="27">{b}</text>
        <path d="M-26 26L26-26" stroke={fill} strokeWidth="1.1" />
      </g>
    </svg>
  );
}
