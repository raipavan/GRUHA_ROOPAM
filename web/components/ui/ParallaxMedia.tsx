"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Slow parallax for editorial imagery. The image is scaled slightly beyond its
 * frame so the movement never exposes an edge. Reduced motion keeps it still.
 */
export default function ParallaxMedia({
  src,
  srcSet,
  sizes,
  alt,
  className,
  imageClassName,
  width,
  height,
  amount = 26,
  scale = 1.1,
  eager = false,
}: {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
  /** Wrapper classes — use this to set the frame's aspect ratio or position. */
  className?: string;
  /** Extra classes on the image itself. */
  imageClassName?: string;
  width?: number;
  height?: number;
  /** Travel in pixels across the viewport pass. */
  amount?: number;
  /** Extra zoom that gives the image room to move. */
  scale?: number;
  eager?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-amount, amount]);

  return (
    <div ref={ref} className={`overflow-hidden ${className ?? ""}`}>
      <motion.img
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={eager ? "high" : undefined}
        style={reduced ? undefined : { y, scale }}
        className={`h-full w-full object-cover ${imageClassName ?? ""}`}
      />
    </div>
  );
}
