"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

/**
 * A two-pixel gold line that fills as the page scrolls. It sits above the nav
 * so it reads as a quiet progress indicator rather than a loading bar.
 */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const reduced = useReducedMotion();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gold"
      style={{ scaleX: reduced ? scrollYProgress : smooth }}
    />
  );
}
