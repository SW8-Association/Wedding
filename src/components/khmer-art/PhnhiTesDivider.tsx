import { useGoldFoil } from "./GoldFoil";
import { Lotus, Vine } from "./Filigree";

export function PhnhiTesDivider({ className = "" }: { className?: string }) {
  const { fill, defs } = useGoldFoil();
  return (
    <svg viewBox="-145 -30 290 50" aria-hidden className={`mx-auto w-36 ${className}`}>
      <defs>{defs}</defs>
      <g fill={fill}>
        <Lotus />
        {[-1,1].map(s => <g transform={`scale(${s} 1)`} key={s}>
          <g transform="translate(14 5) scale(.69 .59)"><Vine fine /></g>
          <path d="M11 8Q35 14 62 7L145 4L62 5Q35 11 11 8Z" />
          <path d="M80-1L85-4L90-1L85 1Z" />
        </g>)}
      </g>
    </svg>
  );
}
