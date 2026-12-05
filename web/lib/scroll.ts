"use client";

import type Lenis from "lenis";

type LenisWindow = Window & { __lenis?: Lenis };

export function getLenis(): Lenis | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as LenisWindow).__lenis;
}

export function setLenis(lenis: Lenis | undefined) {
  if (typeof window === "undefined") return;
  (window as LenisWindow).__lenis = lenis;
}

/** Scroll to a y-position or element, through Lenis when it owns the scroll. */
export function scrollToTarget(target: number | HTMLElement, offset = 0) {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.4 });
    return;
  }
  const top =
    typeof target === "number"
      ? target
      : target.getBoundingClientRect().top + window.scrollY + offset;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
}

/** Pause page scrolling (drawers, lightboxes). Returns the undo function. */
export function lockScroll(): () => void {
  const lenis = getLenis();
  lenis?.stop();
  const html = document.documentElement;
  const previous = html.style.overflow;
  html.style.overflow = "hidden";
  return () => {
    html.style.overflow = previous;
    lenis?.start();
  };
}
