"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import { lockScroll } from "@/lib/scroll";
import type { Space } from "@/lib/spaceTypes";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Full-screen walkthrough of a set of spaces: swipe, arrows, Escape. */
export default function Lightbox({
  spaces,
  index,
  onClose,
}: {
  spaces: Space[];
  index: number;
  onClose: () => void;
}) {
  const [current, setCurrent] = useState(index);
  const [direction, setDirection] = useState(0);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const space = spaces[current];

  const go = useCallback(
    (delta: number) => {
      setDirection(delta);
      setCurrent((c) => (c + delta + spaces.length) % spaces.length);
    },
    [spaces.length],
  );

  useEffect(() => {
    const unlock = lockScroll();
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      unlock();
      document.removeEventListener("keydown", onKey);
    };
  }, [go, onClose]);

  // Preload neighbours.
  useEffect(() => {
    [-1, 1].forEach((d) => {
      const img = new Image();
      img.src = spaces[(current + d + spaces.length) % spaces.length].image.replace("-1280.webp", "-1920.webp");
    });
  }, [current, spaces]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -70 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 70 || info.velocity.x > 400) go(-1);
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${space.title} — walkthrough`}
      className="fixed inset-0 z-[100] flex flex-col bg-[#1B0D0C] text-ivory lg:flex-row"
      initial={{ clipPath: "inset(50% 0% 50% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ clipPath: "inset(50% 0% 50% 0%)" }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
    >
      {/* image stage */}
      <div className="relative min-h-0 flex-1 overflow-hidden" data-cursor="Drag">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.img
            key={space.slug}
            src={space.image.replace("-1280.webp", "-1920.webp")}
            srcSet={luxSrcSetFromUrl(space.image)}
            sizes="(min-width: 1024px) 70vw, 100vw"
            alt={space.alt}
            custom={direction}
            variants={{
              enter: (d: number) => ({ x: d >= 0 ? "12%" : "-12%", opacity: 0, scale: 1.08 }),
              center: { x: "0%", opacity: 1, scale: 1 },
              exit: (d: number) => ({ x: d >= 0 ? "-12%" : "12%", opacity: 0, scale: 0.98 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.9, ease: EASE }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={onDragEnd}
            className="absolute inset-0 h-full w-full cursor-grab touch-pan-y select-none object-cover active:cursor-grabbing"
            draggable={false}
          />
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#1B0D0C]/80 to-transparent" />
        <div className="absolute bottom-5 left-5 flex gap-2 md:bottom-8 md:left-8">
          <button type="button" onClick={() => go(-1)} aria-label="Previous space" className="tap-44 grid place-items-center rounded-full border border-ivory/30 bg-[#1B0D0C]/50 text-lg backdrop-blur-md hover:border-gold hover:text-gold">
            ←
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next space" className="tap-44 grid place-items-center rounded-full border border-ivory/30 bg-[#1B0D0C]/50 text-lg backdrop-blur-md hover:border-gold hover:text-gold">
            →
          </button>
        </div>
        <p className="absolute bottom-7 right-5 font-display text-2xl tabular-nums md:bottom-10 md:right-8">
          {String(current + 1).padStart(2, "0")}
          <span className="text-base text-gold"> / {String(spaces.length).padStart(2, "0")}</span>
        </p>
      </div>

      {/* details */}
      <aside data-lenis-prevent="" className="blueprint-grid relative max-h-[46dvh] overflow-y-auto bg-chocolate px-6 pb-8 pt-6 lg:max-h-none lg:w-[26rem] lg:px-10 lg:pt-24">
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close walkthrough"
          className="tap-44 absolute right-3 top-3 grid place-items-center text-3xl leading-none text-ivory hover:text-gold lg:right-6 lg:top-6"
        >
          ×
        </button>
        <AnimatePresence mode="wait">
          <motion.div key={space.slug} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: EASE }}>
            <div className="flex flex-wrap gap-2 pr-10">
              {space.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-olive px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory">
                  {tag}
                </span>
              ))}
            </div>
            <h3 className="mt-5 font-display text-[clamp(2rem,1.4rem+1.6vw,3rem)] font-light leading-[1.02]">{space.title}</h3>
            <p className="mt-2 font-display text-lg italic text-gold">{space.tagline}</p>
            <p className="mt-5 text-sm leading-relaxed text-ivory/75">{space.body}</p>
            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-gold/20 pt-5">
              <div>
                <dt className="spec-label text-taupe">Area</dt>
                <dd className="mt-1 font-display text-xl">{space.areaSqft.toLocaleString("en-IN")} sq ft</dd>
              </div>
              <div>
                <dt className="spec-label text-taupe">Dimensions</dt>
                <dd className="mt-1 text-sm">{space.dimensions}</dd>
              </div>
            </dl>
            <ul className="mt-6 space-y-3 border-t border-gold/20 pt-5">
              {space.materials.map((m) => (
                <li key={m.label} className="flex justify-between gap-4 text-sm">
                  <span className="spec-label pt-0.5 text-gold">{m.label}</span>
                  <span className="text-right text-ivory/90">{m.value}</span>
                </li>
              ))}
            </ul>
            <Link href="/contact" onClick={onClose} className="tap-44 mt-8 inline-flex items-center gap-3 rounded-full bg-gold px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-chocolate hover:bg-gold-bright">
              Book a private viewing →
            </Link>
          </motion.div>
        </AnimatePresence>
      </aside>
    </motion.div>
  );
}
