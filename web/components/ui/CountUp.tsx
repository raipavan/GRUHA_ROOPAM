"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

const DURATION = 1500;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Counts a stat from zero when it scrolls into view. Values arrive as display
 * strings ("120+", "4.2M", "96%"), so the prefix, number and suffix are kept.
 */
export default function CountUp({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-8%" });
  const reduced = useReducedMotion();

  const parts = useMemo(() => {
    const match = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
    if (!match) return null;
    const [, prefix, digits, suffix] = match;
    return {
      prefix,
      suffix,
      target: Number(digits),
      decimals: digits.includes(".") ? digits.split(".")[1].length : 0,
    };
  }, [value]);

  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView || reduced || !parts) {
      setDisplay(value);
      return;
    }

    let raf = 0;
    let start = 0;
    const step = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / DURATION);
      const next = parts.target * easeOutCubic(t);
      setDisplay(`${parts.prefix}${next.toFixed(parts.decimals)}${parts.suffix}`);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced, parts, value]);

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ""}`}>
      {display}
    </span>
  );
}
