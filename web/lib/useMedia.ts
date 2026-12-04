"use client";

import { useSyncExternalStore } from "react";

/**
 * SSR-safe media query hook. The server (and first client render) always sees
 * `serverDefault`, so markup hydrates identically; the real value lands on the
 * next commit.
 */
export function useMediaQuery(query: string, serverDefault = false): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverDefault,
  );
}

/** Desktop "system" experience: large screen and a precise pointer. */
export const DESKTOP_QUERY = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";
export const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
export const MOBILE_QUERY = "(max-width: 767px)";

export function useIsDesktop() {
  return useMediaQuery(DESKTOP_QUERY);
}

export function useReducedMotionPref() {
  return useMediaQuery(REDUCED_QUERY);
}

export function useIsMobile() {
  return useMediaQuery(MOBILE_QUERY);
}

export function isIOSDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export function isSafariBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /Safari/i.test(ua) && !/Chrome|Chromium|Android|Edg|OPR|Firefox/i.test(ua);
}
