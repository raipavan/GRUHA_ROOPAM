"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import { lockScroll } from "@/lib/scroll";
import type { Space } from "@/lib/spaceTypes";
import type { SectionHeading } from "@/lib/types";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Full-screen interior walk-through. The section pins while each render fills
 * the screen; scrolling "walks into" the room (slow push-in) and the next
 * room opens from a doorway-shaped aperture in the centre of the frame.
 */
function Slide({
  space,
  index,
  count,
  progress,
}: {
  space: Space;
  index: number;
  count: number;
  progress: MotionValue<number>;
}) {
  const seg = 1 / count;
  // Reveal window for this slide (the first is already open).
  const a = Math.max(0, (index - 0.45) * seg);
  const b = Math.max(0.0001, (index + 0.05) * seg);
  const clip = useTransform(
    progress,
    [a, a + (b - a) * 0.45, b],
    index === 0
      ? ["inset(0% 0% 0% 0%)", "inset(0% 0% 0% 0%)", "inset(0% 0% 0% 0%)"]
      : ["inset(50% 50% 50% 50%)", "inset(14% 36% 0% 36%)", "inset(0% 0% 0% 0%)"],
  );
  // Walk in: push in while visible, faster while the next room opens.
  const scale = useTransform(progress, [a, (index + 0.55) * seg, (index + 1.05) * seg], [1.18, 1.04, 1.32]);
  const dim = useTransform(progress, [(index + 0.55) * seg, (index + 1.05) * seg], [0, 0.55]);
  const src = space.image.replace("-1280.webp", "-1920.webp");

  return (
    <motion.div className="absolute inset-0 overflow-hidden will-change-[clip-path]" style={{ clipPath: clip, zIndex: index }}>
      <motion.img
        src={src}
        srcSet={luxSrcSetFromUrl(space.image)}
        sizes="100vw"
        alt={space.alt}
        loading={index === 0 ? "eager" : "lazy"}
        className="absolute inset-0 h-full w-full object-cover will-change-transform"
        style={{ scale }}
        draggable={false}
      />
      <motion.div className="absolute inset-0 bg-[#1B0D0C]" style={{ opacity: dim }} />
    </motion.div>
  );
}

function SpecsPanel({ space, onClose }: { space: Space; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const unlock = lockScroll();
    panelRef.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      unlock();
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <motion.div className="fixed inset-0 z-[95]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button type="button" aria-label="Close specs" onClick={onClose} className="absolute inset-0 bg-[#1B0D0C]/60 backdrop-blur-sm" />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${space.title} — spatial specs`}
        data-lenis-prevent=""
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
        className="blueprint-grid absolute bottom-0 right-0 top-0 flex w-full max-w-md flex-col overflow-y-auto bg-chocolate p-8 text-ivory max-md:top-auto max-md:h-[78dvh] max-md:max-w-none max-md:rounded-t-2xl"
      >
        <div className="flex items-center justify-between">
          <p className="spec-label text-gold">Spatial specs</p>
          <button type="button" onClick={onClose} className="tap-44 -mr-3 grid place-items-center text-2xl leading-none text-ivory" aria-label="Close">
            ×
          </button>
        </div>
        <h3 className="mt-6 font-display text-4xl font-light leading-tight">{space.title}</h3>
        <p className="mt-4 text-sm leading-relaxed text-ivory/70">{space.body}</p>
        <dl className="mt-8 grid grid-cols-2 gap-px border border-gold/20 bg-gold/20">
          <div className="bg-chocolate p-4">
            <dt className="spec-label text-taupe">Area</dt>
            <dd className="mt-1 font-display text-2xl">{space.areaSqft.toLocaleString("en-IN")} sq ft</dd>
          </div>
          <div className="bg-chocolate p-4">
            <dt className="spec-label text-taupe">Dimensions</dt>
            <dd className="mt-1 text-sm">{space.dimensions}</dd>
          </div>
        </dl>
        <ul className="mt-8 divide-y divide-gold/15 border-y border-gold/15">
          {space.materials.map((m) => (
            <li key={m.label} className="flex items-baseline justify-between gap-4 py-4">
              <span className="spec-label text-gold">{m.label}</span>
              <span className="text-right text-sm text-ivory/90">{m.value}</span>
            </li>
          ))}
        </ul>
      </motion.div>
    </motion.div>
  );
}

export default function InteriorWalkthrough({ heading, spaces }: { heading: SectionHeading; spaces: Space[] }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState(0);
  const [specs, setSpecs] = useState<Space | null>(null);
  const count = spaces.length;

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const barScale = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const introOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0]);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(count - 1, Math.max(0, Math.floor(p * count + 0.2)));
    setActive((cur) => (cur === next ? cur : next));
  });

  const space = spaces[active];

  return (
    <section
      ref={sectionRef}
      id="interiors"
      data-nav-theme="dark"
      aria-label="Flagship spaces walk-through"
      className="relative bg-chocolate-deep text-ivory"
      style={{ height: `${count * 110 + 40}vh` }}
    >
      <div className="h-screen-d sticky top-0 overflow-hidden">
        {spaces.map((s, i) => (
          <Slide key={s.slug} space={s} index={i} count={count} progress={scrollYProgress} />
        ))}

        <div className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(0deg,rgba(27,13,12,0.88)_0%,rgba(27,13,12,0.25)_42%,transparent_60%),linear-gradient(180deg,rgba(27,13,12,0.6)_0%,transparent_22%)]" />

        {/* section intro, fades as the walk begins */}
        <motion.div style={{ opacity: introOpacity }} className="container-x pointer-events-none absolute inset-x-0 top-28 z-30 md:top-32">
          <p className="spec-label text-gold">{heading.eyebrow}</p>
          <p className="mt-3 max-w-xs text-sm text-ivory/75">{heading.body}</p>
        </motion.div>

        {/* active room copy */}
        <div className="container-x absolute inset-x-0 bottom-0 z-30 pb-[max(2rem,env(safe-area-inset-bottom))] md:pb-12">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <AnimatePresence mode="wait">
              <motion.div key={space.slug} initial="hidden" animate="show" exit="exit" className="max-w-3xl">
                <motion.p
                  className="spec-label text-gold"
                  variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 }, exit: { opacity: 0 } }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  {String(active + 1).padStart(2, "0")} — {space.tags.join(" · ")}
                </motion.p>
                <h2 className="mt-4 font-display text-[clamp(2.6rem,1rem+5.4vw,7.5rem)] font-light leading-[0.92] tracking-[-0.035em]">
                  {space.title.split(" ").map((word, i) => (
                    <span key={`${word}-${i}`} className="mask-line">
                      <motion.span
                        variants={{ hidden: { y: "105%" }, show: { y: "0%" }, exit: { y: "-105%" } }}
                        transition={{ duration: 0.9, delay: i * 0.05, ease: EASE }}
                      >
                        {word}&nbsp;
                      </motion.span>
                    </span>
                  ))}
                </h2>
                <motion.p
                  className="mt-5 max-w-lg text-[15px] leading-relaxed text-ivory/80"
                  variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 }, exit: { opacity: 0 } }}
                  transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
                >
                  {space.tagline} {space.areaSqft.toLocaleString("en-IN")} sq ft · {space.dimensions}
                </motion.p>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setSpecs(space)}
                data-cursor="Specs"
                className="tap-44 inline-flex items-center gap-3 rounded-full border border-gold/60 bg-chocolate/40 px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-ivory backdrop-blur-md transition-colors hover:bg-gold hover:text-chocolate"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                Spatial specs
              </button>
              <p className="font-display text-3xl font-light tabular-nums text-ivory/90 md:text-4xl">
                {String(active + 1).padStart(2, "0")}
                <span className="text-lg text-gold"> / {String(count).padStart(2, "0")}</span>
              </p>
            </div>
          </div>
          <div className="mt-6 h-px bg-ivory/15">
            <motion.div className="h-px origin-left bg-gold" style={{ scaleX: barScale }} />
          </div>
        </div>
      </div>

      <AnimatePresence>{specs ? <SpecsPanel space={specs} onClose={() => setSpecs(null)} /> : null}</AnimatePresence>
    </section>
  );
}
