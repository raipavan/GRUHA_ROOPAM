"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { HomeContent } from "@/lib/types";
import { IMG } from "@/lib/seed";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center bg-ink">
      <span className="eyebrow animate-pulse">Preparing the site</span>
    </div>
  ),
});

const phases = [
  {
    kicker: "01 — Foundation",
    title: "We start below the ground.",
    body: "Site studies, soil, levels and a foundation built for the long term — the part of a home you never see.",
  },
  {
    kicker: "02 — Structure",
    title: "Then we raise the frame.",
    body: "RCC columns, slabs and beams, cast and cured under our own engineers. The skeleton of everything that follows.",
  },
  {
    kicker: "03 — Craft",
    title: "Walls, openings, light.",
    body: "Brickwork, glazing and finishes that turn a structure into a home. This is where the drawings become rooms.",
  },
  {
    kicker: "04 — Handover",
    title: "And finally, a home.",
    body: "Landscape, lighting and the small details you notice every day. We hand over keys, not excuses.",
  },
  {
    kicker: "05 — Interiors",
    title: "Step inside.",
    body: "Every room is drawn around the way you actually live — the light, the texture, the quiet corners.",
  },
];

const smoothstep = (edge0: number, edge1: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

export default function HeroSequence({ home }: { home: HomeContent }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const progress = useRef(0);
  const barRef = useRef<HTMLDivElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);
  const fadeRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef(-1);
  const [phase, setPhase] = useState(-1);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    gsap.registerPlugin(ScrollTrigger);

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top top",
      end: "bottom bottom",
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        progress.current = p;
        if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
        if (pctRef.current) {
          pctRef.current.textContent = String(Math.round(p * 100)).padStart(2, "0");
        }
        if (fadeRef.current) {
          fadeRef.current.style.opacity = String(smoothstep(0.9, 1, p) * 0.95);
        }
        const next =
          p < 0.03 ? -1 : p < 0.2 ? 0 : p < 0.38 ? 1 : p < 0.58 ? 2 : p < 0.8 ? 3 : 4;
        if (next !== phaseRef.current) {
          phaseRef.current = next;
          setPhase(next);
        }
      },
    });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);

    return () => {
      trigger.kill();
      window.removeEventListener("load", refresh);
    };
  }, [reduced]);

  const intro = phase === -1;

  if (reduced) {
    return (
      <section className="relative flex min-h-screen items-end overflow-hidden pb-16 pt-28">
        <img
          src={IMG.villa}
          alt="A completed Griha Roopam residence at dusk"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
        <div className="container-x relative">
          <p className="eyebrow">{home.eyebrow}</p>
          <h1 className="mt-5 max-w-4xl font-display text-[13vw] leading-[0.94] text-bone md:text-[7vw]">
            {home.title}
          </h1>
          <p className="mt-6 max-w-lg text-sm leading-relaxed text-bone-dim md:text-base">
            {home.subtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={home.ctaHref} className="btn-solid">
              {home.ctaLabel}
            </Link>
            <Link href="/projects" className="btn-ghost">
              Explore projects
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} className="relative h-[520vh] bg-ink md:h-[640vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <HeroScene progress={progress} />

        {/* legibility gradients */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/85 via-transparent to-ink/90" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/20 to-transparent" />

        {/* copy overlay */}
        <div className="pointer-events-none absolute inset-0 z-20 drop-shadow-[0_2px_24px_rgba(0,0,0,0.85)]">
          <div className="container-x flex h-full flex-col justify-end pb-24 pt-28 md:pb-28">
            <AnimatePresence mode="wait">
              {intro ? (
                <motion.div
                  key="intro"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-4xl"
                >
                  <p className="eyebrow">{home.eyebrow}</p>
                  <h1 className="mt-5 font-display text-[13vw] leading-[0.92] text-bone md:text-[7vw]">
                    {home.title}
                  </h1>
                  <p className="mt-6 max-w-lg text-sm leading-relaxed text-bone-dim md:text-base">
                    {home.subtitle}
                  </p>
                  <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-3">
                    <Link href={home.ctaHref} className="btn-solid">
                      {home.ctaLabel}
                    </Link>
                    <Link href="/projects" className="btn-ghost">
                      Explore projects
                    </Link>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={phase}
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -18 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-2xl"
                >
                  <p className="eyebrow">{phases[phase]?.kicker}</p>
                  <h2 className="mt-4 font-display text-5xl leading-[0.98] text-bone md:text-7xl">
                    {phases[phase]?.title}
                  </h2>
                  <p className="mt-5 max-w-md text-sm leading-relaxed text-bone-dim md:text-base">
                    {phases[phase]?.body}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* step rail */}
        <div className="absolute inset-x-0 bottom-0 z-30">
          <div className="container-x flex items-end justify-between pb-5">
            <div className="hidden items-center gap-6 md:flex">
              {["Foundation", "Structure", "Craft", "Handover", "Inside"].map((label, index) => (
                <span
                  key={label}
                  className={`text-[10px] uppercase tracking-[0.18em] transition-colors duration-500 ${
                    (intro ? -1 : phase) === index ? "text-brass" : "text-bone-dim/45"
                  }`}
                >
                  <span className="mr-2 tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                  {label}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-bone-dim/70">
              <span>{intro ? home.scrollHint : "Build sequence"}</span>
              <span className="tabular-nums text-brass">
                <span ref={pctRef}>00</span>%
              </span>
            </div>
          </div>
          <div className="h-px w-full bg-line">
            <div ref={barRef} className="h-px origin-left bg-brass" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>

        <div ref={fadeRef} className="pointer-events-none absolute inset-0 z-40 bg-ink opacity-0" />
      </div>
    </section>
  );
}
