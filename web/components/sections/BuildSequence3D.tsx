"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { SceneState } from "@/components/three/BuildingScene";
import { useScrollProgress } from "@/lib/useScrollProgress";
import { DESKTOP_QUERY, REDUCED_QUERY, useMediaQuery } from "@/lib/useMedia";

const BuildingScene = dynamic(() => import("@/components/three/BuildingScene"), {
  ssr: false,
  loading: () => null,
});

const EASE = [0.22, 1, 0.36, 1] as const;

const STAGES = [
  {
    at: 0,
    number: "00",
    label: "Blueprint",
    title: "It begins as a drawing.",
    body: "Thousands of decisions, plotted in gold before a single bag of cement is ordered.",
    spec: [
      ["Drawings", "214 sheets"],
      ["BOQ", "Line-item, fixed"],
    ],
  },
  {
    at: 0.12,
    number: "01",
    label: "Foundation",
    title: "Footings set on tested ground.",
    body: "Isolated RCC footings and a raised plinth — poured, vibrated and cured for 28 days.",
    spec: [
      ["Concrete", "M25 design mix"],
      ["Rebar", "Fe-550D"],
    ],
  },
  {
    at: 0.26,
    number: "02",
    label: "Frame",
    title: "A frame on a checked grid.",
    body: "Columns rise on a 6-metre grid, plumbed to the millimetre before the first slab is cast.",
    spec: [
      ["Grid", "6.0 × 5.0 m"],
      ["Columns", "450 × 450 mm"],
    ],
  },
  {
    at: 0.42,
    number: "03",
    label: "Slabs & Walls",
    title: "Floor by floor, it closes in.",
    body: "Post-tensioned slabs, a three-metre cantilever and insulated walls shape the volumes.",
    spec: [
      ["Cantilever", "3.0 m"],
      ["Slab", "200 mm PT"],
    ],
  },
  {
    at: 0.62,
    number: "04",
    label: "Envelope",
    title: "Glass, and teak, and shade.",
    body: "Low-E glazing wraps the living floors; a screen of Burma-teak fins filters the western sun.",
    spec: [
      ["Glazing", "Low-E double"],
      ["Fins", "Burma teak, 22 nos"],
    ],
  },
  {
    at: 0.78,
    number: "05",
    label: "Roof",
    title: "A pitched roof for the monsoon.",
    body: "Deep overhangs, a timber gable and concealed gutters keep the façade dry for decades.",
    spec: [
      ["Pitch", "18°"],
      ["Overhang", "1.2 m"],
    ],
  },
  {
    at: 0.9,
    number: "06",
    label: "Home",
    title: "Landscaped, lit, handed over.",
    body: "The pool is filled, the garden planted and the lights come on. We hand over keys, not excuses.",
    spec: [
      ["Warranty", "10-yr structural"],
      ["Handover", "As-built set"],
    ],
  },
] as const;

function stageFor(p: number) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) if (p >= STAGES[i].at) index = i;
  return index;
}

export default function BuildSequence3D() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stateRef = useRef<SceneState>({ target: 0, value: 0, px: 0, py: 0 });
  const barRef = useRef<HTMLDivElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);
  const [stage, setStage] = useState(0);
  const [mounted, setMounted] = useState(false);
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const reduced = useMediaQuery(REDUCED_QUERY);

  useScrollProgress(sectionRef, (p) => {
    stateRef.current.target = reduced ? 1 : p;
    if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
    if (pctRef.current) pctRef.current.textContent = String(Math.round(p * 100)).padStart(2, "0");
    const next = stageFor(p);
    setStage((cur) => (cur === next ? cur : next));
  });

  useEffect(() => {
    if (reduced) stateRef.current = { ...stateRef.current, target: 1, value: 1 };
  }, [reduced]);

  // Only keep the WebGL context alive near the viewport.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setMounted(entry.isIntersecting), {
      rootMargin: "60% 0px 60% 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!desktop) return;
    const onMove = (event: PointerEvent) => {
      stateRef.current.px = (event.clientX / window.innerWidth) * 2 - 1;
      stateRef.current.py = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [desktop]);

  const active = STAGES[stage];

  return (
    <section
      ref={sectionRef}
      id="build"
      data-nav-theme="dark"
      aria-label="3D build sequence: watch the villa assemble"
      className={`relative bg-chocolate-deep text-ivory ${reduced ? "" : "h-[620vh]"}`}
    >
      <div className="h-screen-d sticky top-0 overflow-hidden">
        {/* atmosphere */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_55%,#5A3430_0%,#402220_38%,#2C1614_72%,#1B0D0C_100%)]" />
        <div className="blueprint-grid absolute inset-0 opacity-50" />

        <div className="absolute inset-0" data-cursor={desktop ? "Explore" : undefined}>
          {mounted ? (
            <BuildingScene state={stateRef} quality={desktop ? "high" : "low"} interactive={desktop} />
          ) : null}
        </div>

        {/* vignette for legibility */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(27,13,12,0.85)_0%,rgba(27,13,12,0.25)_38%,transparent_60%)] max-lg:bg-[linear-gradient(0deg,rgba(27,13,12,0.92)_0%,rgba(27,13,12,0.4)_42%,transparent_65%)]" />

        {/* header row */}
        <div className="container-x pointer-events-none absolute inset-x-0 top-24 flex items-start justify-between md:top-28">
          <div>
            <p className="spec-label text-gold">The build sequence</p>
            <p className="mt-2 hidden max-w-[16rem] text-xs leading-relaxed text-ivory/55 md:block">
              One villa, assembled the way we build it on site. Scroll to raise it.
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="whitespace-nowrap font-display text-[clamp(3rem,7vw,6.5rem)] font-light leading-none tabular-nums text-ivory/90">
              {active.number}
              <span className="text-gold">/06</span>
            </p>
          </div>
        </div>

        {/* stage copy */}
        <div className="container-x pointer-events-none absolute inset-x-0 bottom-28 md:bottom-32 lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.label}
              className="max-w-[28rem]"
              initial="hidden"
              animate="show"
              exit="exit"
            >
              <motion.p
                className="spec-label text-gold"
                variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 }, exit: { opacity: 0 } }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                {active.number} — {active.label}
              </motion.p>
              <h2 className="mt-4 font-display text-[clamp(2.1rem,1rem+3vw,4.6rem)] font-light leading-[0.98] tracking-[-0.03em]">
                {active.title.split(" ").map((word, i) => (
                  <span key={`${word}-${i}`} className="mask-line">
                    <motion.span
                      variants={{ hidden: { y: "105%" }, show: { y: "0%" }, exit: { y: "-105%" } }}
                      transition={{ duration: 0.8, delay: 0.04 * i, ease: EASE }}
                    >
                      {word}&nbsp;
                    </motion.span>
                  </span>
                ))}
              </h2>
              <motion.p
                className="mt-5 max-w-sm text-[15px] leading-relaxed text-ivory/70"
                variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 }, exit: { opacity: 0 } }}
                transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
              >
                {active.body}
              </motion.p>
              <motion.dl
                className="mt-7 hidden max-w-sm grid-cols-2 border-t border-gold/25 pt-4 md:grid"
                variants={{ hidden: { opacity: 0 }, show: { opacity: 1 }, exit: { opacity: 0 } }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                {active.spec.map(([label, value]) => (
                  <div key={label}>
                    <dt className="spec-label text-taupe">{label}</dt>
                    <dd className="mt-1 font-display text-lg text-ivory">{value}</dd>
                  </div>
                ))}
              </motion.dl>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* stage rail */}
        <div className="container-x pointer-events-none absolute inset-x-0 bottom-8 md:bottom-10">
          <div className="flex items-center justify-between gap-6 text-[10px] font-semibold uppercase tracking-[0.22em]">
            <ol className="hidden gap-6 lg:flex">
              {STAGES.slice(1).map((s, i) => (
                <li key={s.label} className={`transition-colors duration-500 ${stage >= i + 1 ? "text-gold" : "text-ivory/35"}`}>
                  {s.number} {s.label}
                </li>
              ))}
            </ol>
            <span className="text-ivory/60 lg:hidden">{active.label}</span>
            <span className="tabular-nums text-ivory/70">
              Assembled <span ref={pctRef}>00</span>%
            </span>
          </div>
          <div className="mt-3 h-px bg-ivory/15">
            <div ref={barRef} className="h-px origin-left bg-gold" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </div>
    </section>
  );
}
