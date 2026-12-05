"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import type { ShowcaseItem } from "@/lib/showcase";

// Collage slots: two side columns keep the statement in the middle clear.
// Content comes from the CMS in order; extra tiles beyond eight are ignored.
const SLOTS: { left: string; top: string; w: string; depth: number; mobile?: boolean }[] = [
  { left: "3%", top: "6%", w: "12vw", depth: 1.25, mobile: true },
  { left: "11%", top: "46%", w: "14vw", depth: 0.85 },
  { left: "2%", top: "86%", w: "13vw", depth: 1.5 },
  { left: "14%", top: "120%", w: "10vw", depth: 1.1 },
  { left: "85%", top: "4%", w: "11vw", depth: 1.4, mobile: true },
  { left: "74%", top: "34%", w: "12vw", depth: 0.8 },
  { left: "86%", top: "72%", w: "11vw", depth: 1.2 },
  { left: "73%", top: "112%", w: "16vw", depth: 1.0, mobile: true },
];

function Word({ word, i, total, progress }: { word: string; i: number; total: number; progress: MotionValue<number> }) {
  const start = 0.15 + (i / total) * 0.55;
  const opacity = useTransform(progress, [start, start + 0.06], [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className="inline">
      {word}{" "}
    </motion.span>
  );
}

function Tile({ tile, slot, progress }: { tile: ShowcaseItem; slot: (typeof SLOTS)[number]; progress: MotionValue<number> }) {
  const y = useTransform(progress, [0, 1], [`${30 * slot.depth}vh`, `${-60 * slot.depth}vh`]);
  const rotate = useTransform(progress, [0, 1], [slot.depth > 1 ? -2 : 2, 0]);
  const label = [tile.category, tile.title].filter(Boolean).join(" — ");
  return (
    <motion.figure
      className={`absolute ${slot.mobile ? "" : "hidden md:block"} max-md:!w-[34vw] max-md:opacity-35`}
      style={{ left: slot.left, top: slot.top, width: slot.w, y, rotate, zIndex: Math.round(slot.depth * 10) }}
    >
      <div className="overflow-hidden rounded-[2px] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)]">
        <img
          src={tile.picture.src}
          srcSet={tile.picture.srcSet}
          sizes="(min-width: 768px) 20vw, 40vw"
          alt={tile.picture.alt}
          // Tiles drift in by transform from below the fold; lazy loading misses them.
          decoding="async"
          className="aspect-[4/5] w-full object-cover"
        />
      </div>
      <figcaption className="spec-label mt-2 text-[9px] text-taupe">{label}</figcaption>
    </motion.figure>
  );
}

export default function SiteToSanctuary({ eyebrow, statement, tiles }: { eyebrow: string; statement: string; tiles: ShowcaseItem[] }) {
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const words = statement.split(/\s+/).filter(Boolean);

  return (
    <section ref={ref} data-nav-theme="light" className="relative h-[260vh] bg-sand text-chocolate" aria-label="From bare site to finished home">
      <div className="h-screen-d sticky top-0 overflow-hidden">
        <div className="blueprint-grid absolute inset-0 opacity-60" aria-hidden="true" />
        {tiles.slice(0, SLOTS.length).map((t, i) => (
          <Tile key={`${t.title}-${i}`} tile={t} slot={SLOTS[i]} progress={scrollYProgress} />
        ))}
        <div className="pointer-events-none relative z-20 flex h-full items-center justify-center px-6">
          <div className="max-w-[min(54rem,88vw)] text-center lg:max-w-[52vw]">
            <p className="spec-label text-olive">{eyebrow}</p>
            <p className="mt-6 font-display text-[clamp(1.7rem,0.9rem+2.6vw,3.6rem)] font-light leading-[1.12] tracking-[-0.02em]">
              {words.map((w, i) => (
                <Word key={`${w}-${i}`} word={w} i={i} total={words.length} progress={scrollYProgress} />
              ))}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
