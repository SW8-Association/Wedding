"use client";

import { useEffect, useRef } from "react";
import { useInvitation } from "../invitation/InvitationContext";

function Dove({ side }: { side: "left" | "right" }) {
  return (
    <div className={`dove-${side}`}>
      <div className="flight-path">
        <div className="wedding-dove">
          <div className="wingbeat" />
        </div>
      </div>
    </div>
  );
}

export function WeddingFlight({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  const { data: { theme } } = useInvitation();
  const pair = children && theme.birdFlight !== "none";
  return (
    <div className={`flight-stage ${className}`} aria-hidden data-still={theme.particleEffect === "none" && !theme.birdFlight}>
      {pair && <Dove side="left" />}
      <div className="flight-centre">
        {children}
        <div className="bouquet" />
      </div>
      {pair && <Dove side="right" />}
    </div>
  );
}

/** Start a single passage when a section enters. Scrolling back never reverses the wingbeat. */
export function SectionFlight() {
  const { data: { theme } } = useInvitation();
  const birds = theme.birdFlight ?? (theme.particleEffect === "none" ? "none" : "pair");
  const flowers = theme.particleEffect !== "none";
  const lane = useRef<HTMLDivElement>(null);
  const enabled = birds !== "none" || flowers;
  useEffect(() => {
    const el = lane.current;
    if (!enabled || !el) return;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("in-flight");
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .34) el.classList.add("in-flight");
      else if (!entry.isIntersecting) el.classList.remove("in-flight");
    }, { threshold: [0, .34] });
    observer.observe(el);
    return () => observer.disconnect();
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div className="section-flight" ref={lane} aria-hidden data-effect={theme.particleEffect}>
      {birds !== "none" && <div className="traveller"><div className="wingbeat" /></div>}
      {birds === "pair" && <div className="traveller companion"><div className="wingbeat" /></div>}
      {flowers && <div className="flower-shower">
        {Array.from({ length: theme.flowerDensity === "light" ? 3 : 7 }, (_, i) =>
          <span key={i}><i className="floret" /></span>)}
      </div>}
    </div>
  );
}

/** Outside the section transitions, only the margins receive flowers. */
export function PetalDrift() {
  const { data: { theme } } = useInvitation();
  if (theme.particleEffect === "none") return null;
  return (
    <div aria-hidden className="petal-drift" data-effect={theme.particleEffect}>
      {Array.from({ length: theme.flowerDensity === "light" ? 4 : 10 }, (_, i) => (
        <div className="flower-trail" key={i}>
          <span><i className="floret" /></span>
        </div>
      ))}
    </div>
  );
}
