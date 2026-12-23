import { useId } from "react";

/**
 * Per-SVG gold-foil gradient. Stops read the wedding's CSS vars, so ornaments recolor live
 * with the theme. Returns a unique id because several themed renderers can share a page.
 */
export function useGoldFoil() {
  const id = `khmer-gold-foil-${useId().replace(/:/g, "")}`;
  const defs = (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" style={{ stopColor: "var(--w-gold)" }} />
      <stop offset="0.45" style={{ stopColor: "var(--w-gold-light)" }} />
      <stop offset="0.6" style={{ stopColor: "var(--w-gold)" }} />
      <stop offset="1" style={{ stopColor: "var(--w-gold-light)" }} />
    </linearGradient>
  );
  return { fill: `url(#${id})`, defs };
}
