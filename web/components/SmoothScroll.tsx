"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLenis, setLenis } from "@/lib/scroll";
import { DESKTOP_QUERY, REDUCED_QUERY } from "@/lib/useMedia";

/**
 * Lenis inertial scrolling on the desktop "system" experience only. Touch
 * devices keep native scrolling — iOS/Android momentum is better than any
 * emulation and keeps pinned ScrollTriggers stable.
 */
export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const settle = window.setTimeout(refresh, 900);

    const enableLenis =
      window.matchMedia(DESKTOP_QUERY).matches && !window.matchMedia(REDUCED_QUERY).matches;

    let lenis: Lenis | null = null;
    let raf = 0;
    let onAnchorClick: ((event: MouseEvent) => void) | null = null;

    if (enableLenis) {
      lenis = new Lenis({ lerp: 0.08, smoothWheel: true, wheelMultiplier: 1 });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);

      const tick = (time: number) => {
        lenis?.raf(time);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);

      onAnchorClick = (event: MouseEvent) => {
        const anchor = (event.target as HTMLElement | null)?.closest(
          'a[href^="#"]',
        ) as HTMLAnchorElement | null;
        const hash = anchor?.getAttribute("href");
        if (!hash || hash.length < 2) return;
        const el = document.querySelector(hash);
        if (!el) return;
        event.preventDefault();
        lenis?.scrollTo(el as HTMLElement, { offset: -72, duration: 1.4 });
      };
      document.addEventListener("click", onAnchorClick);
    }

    return () => {
      clearTimeout(settle);
      window.removeEventListener("load", refresh);
      if (onAnchorClick) document.removeEventListener("click", onAnchorClick);
      cancelAnimationFrame(raf);
      lenis?.destroy();
      setLenis(undefined);
    };
  }, []);

  useEffect(() => {
    getLenis()?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return null;
}
