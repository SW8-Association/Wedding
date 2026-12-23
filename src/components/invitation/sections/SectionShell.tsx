"use client";

import { useEffect, useRef } from "react";
import { PhnhiTesDivider } from "@/components/khmer-art/PhnhiTesDivider";
import { SectionFlight } from "@/components/khmer-art/WeddingFlight";

export function SectionShell({ id, title, children, className = "" }: {
  id: string;
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    // The browser drives the effects directly where possible. Older engines get one entrance.
    if (!section.current || CSS.supports("animation-timeline: view()") || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("entered");
        observer.unobserve(entry.target);
      }
    });
    section.current.querySelectorAll("header, .flight-stage, .family-columns, .story-print, .photo-album button, .programme-row, .closing-crest")
      .forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <section ref={section}
      id={id}
      aria-label={title}
      className={`letter-section ${className}`}
    >
      <SectionFlight />
      {title && (
        <header className="mb-8 text-center">
          <h2 className="font-kh-display kh-heading text-2xl text-balance text-w-gold">{title}</h2>
          <PhnhiTesDivider className="mt-2" />
        </header>
      )}
      {children}
    </section>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return <p role="status" className="font-body mt-3 border-y border-w-gold/40 px-3 py-2 text-center text-sm text-w-ink">{children}</p>;
}

/** Themed form primitives for guest-facing forms. */
export const fieldClass = "letter-field font-body";
export const labelClass = "font-body mb-1 block text-sm text-w-muted";
export const primaryBtnClass = "letter-action font-display";
export const ghostBtnClass = "letter-link font-body";
