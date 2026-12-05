"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Report 0–1 progress while a tall section scrolls past a sticky viewport
 * (section top hits viewport top → section bottom hits viewport bottom).
 * The callback runs outside React state so it is safe to call per frame.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  onProgress: (progress: number) => void,
  options: { start?: string; end?: string; enabled?: boolean } = {},
) {
  const { start = "top top", end = "bottom bottom", enabled = true } = options;

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: el,
      start,
      end,
      invalidateOnRefresh: true,
      onUpdate: (self) => onProgress(self.progress),
    });
    onProgress(trigger.progress);
    return () => trigger.kill();
    // onProgress is expected to be stable (ref-writing callbacks)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, start, end, enabled]);
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Local 0–1 progress of `p` inside the window [a, b]. */
export const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
