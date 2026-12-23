/**
 * Device frame for live previews. `transform` makes this box the containing block for the renderer's
 * `position: fixed` layers (gate and particles), so they stay inside the frame.
 */
export function PreviewFrame({ device = "mobile", children }: { device?: "mobile" | "desktop"; children: React.ReactNode }) {
  const size = device === "mobile" ? "h-[844px] w-[390px] rounded-[44px] border-[10px]" : "h-[720px] w-[1100px] rounded-xl border-[6px]";
  return (
    <div className={`relative max-w-full shrink-0 overflow-hidden border-ink bg-ink shadow-2xl ${size}`} style={{ transform: "translateZ(0)" }}>
      <div className="h-full w-full overflow-y-auto overscroll-contain">{children}</div>
    </div>
  );
}
