"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import AccentText from "@/components/ui/AccentText";
import type { SectionHeading, Testimonial } from "@/lib/types";
import { REDUCED_QUERY, useMediaQuery } from "@/lib/useMedia";

const EASE = [0.22, 1, 0.36, 1] as const;
const DWELL_MS = 9000;

export default function Testimonials({ heading, testimonials }: { heading: SectionHeading; testimonials: Testimonial[] }) {
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);
  const reduced = useMediaQuery(REDUCED_QUERY);

  useEffect(() => {
    if (hold || reduced || testimonials.length < 2) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % testimonials.length), DWELL_MS);
    return () => window.clearTimeout(t);
  }, [index, hold, reduced, testimonials.length]);

  if (!testimonials.length) return null;
  const current = testimonials[index] ?? testimonials[0];

  return (
    <section
      data-nav-theme="dark"
      className="relative overflow-hidden bg-chocolate-deep py-[clamp(5rem,10vw,9rem)] text-ivory"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
    >
      <div className="blueprint-grid-dark pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[6vw] right-[4vw] select-none font-display text-[34vw] font-light italic leading-none text-gold/[0.06]"
      >
        &ldquo;
      </span>

      <div className="container-x relative grid grid-cols-[minmax(0,1fr)] gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-20">
        <div className="flex flex-col">
          <p className="spec-label text-gold">{heading.eyebrow}</p>
          <h2 className="text-display-md mt-5 max-w-md font-display font-light">
            <AccentText text={heading.title} />
          </h2>

          {/* homeowners, as a tab list */}
          <div
            className="mt-10 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] lg:mt-auto lg:flex-col lg:gap-0 lg:overflow-visible lg:border-t lg:border-ivory/15 lg:pb-0"
            role="tablist"
            aria-label="Choose a testimonial"
          >
            {testimonials.map((t, i) => {
              const active = i === index;
              return (
                <button
                  key={`${t.author}-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setIndex(i)}
                  className={`group relative flex shrink-0 items-baseline gap-4 rounded-full border px-4 py-2.5 text-left transition-colors lg:rounded-none lg:border-0 lg:border-b lg:border-ivory/15 lg:px-0 lg:py-5 ${
                    active ? "border-gold text-ivory" : "border-ivory/20 text-ivory/50 hover:text-ivory/85"
                  }`}
                >
                  <span className={`spec-label tabular-nums ${active ? "text-gold" : "text-ivory/40"}`}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="whitespace-nowrap font-display text-base lg:text-xl">{t.author}</span>
                  <span className="hidden text-xs text-ivory/45 lg:ml-auto lg:inline">{t.project}</span>
                  {active ? (
                    <motion.span
                      key={`${index}-${hold}`}
                      className="absolute bottom-[-1px] left-0 hidden h-px w-full origin-left bg-gold lg:block"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: hold || reduced ? 0 : DWELL_MS / 1000, ease: "linear" }}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative min-h-[22rem] lg:min-h-[30rem]">
          <AnimatePresence mode="wait">
            <motion.figure
              key={index}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="flex h-full flex-col"
            >
              <div className="flex gap-1.5 text-sm text-gold" aria-label={`${current.rating} out of 5`}>
                {Array.from({ length: current.rating }).map((_, star) => (
                  <span key={star} aria-hidden="true">
                    ★
                  </span>
                ))}
              </div>
              <blockquote className="mt-8 font-display text-[clamp(1.6rem,0.9rem+2.2vw,3.2rem)] font-light leading-[1.18] tracking-[-0.015em]">
                &ldquo;{current.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-10 flex items-center gap-5 border-t border-gold/30 pt-6">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/50 font-display text-lg text-gold">
                  {current.author
                    .split(/\s+/)
                    .filter((part) => /^[A-Za-z]/.test(part))
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")}
                </span>
                <span>
                  <span className="block font-display text-xl">{current.author}</span>
                  <span className="spec-label mt-1 block text-ivory/55">
                    {[current.role, current.project].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
