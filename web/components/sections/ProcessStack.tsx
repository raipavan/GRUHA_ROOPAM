"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import AccentText from "@/components/ui/AccentText";
import type { BuildStep } from "@/lib/showcase";
import type { SectionHeading } from "@/lib/types";

function Card({ step, i, total, progress }: { step: BuildStep; i: number; total: number; progress: MotionValue<number> }) {
  const start = i / total;
  const scale = useTransform(progress, [start, 1], [1, 1 - (total - 1 - i) * 0.035]);
  const dim = useTransform(progress, [start, Math.min(1, start + 1 / total)], [0, i === total - 1 ? 0 : 0.45]);

  return (
    <div className="h-screen-d sticky top-0 flex items-center justify-center px-2 md:px-6" style={{ paddingTop: `calc(5.5rem + ${i * 14}px)` }}>
      <motion.article
        style={{ scale }}
        className="relative grid h-[78vh] w-full max-w-[1500px] origin-top overflow-hidden rounded-[4px] bg-chocolate text-ivory shadow-[0_-30px_80px_-40px_rgba(0,0,0,0.7)] md:grid-cols-[1.25fr_1fr]"
      >
        <div className="relative min-h-[34vh] overflow-hidden">
          <img
            src={step.picture.src}
            srcSet={step.picture.srcSet}
            sizes="(min-width: 768px) 60vw, 100vw"
            alt={step.picture.alt}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-chocolate/30" />
          {step.weeks ? (
            <span className="spec-label absolute left-5 top-5 rounded-full bg-[#1B0D0C]/55 px-3 py-1.5 text-ivory backdrop-blur-md">{step.weeks}</span>
          ) : null}
        </div>
        <div className="blueprint-grid-dark relative flex flex-col justify-between p-6 md:p-12">
          <span className="font-display text-[clamp(4rem,9vw,9rem)] font-light leading-none text-gold/85">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <h3 className="font-display text-[clamp(1.9rem,1.2rem+2vw,3.4rem)] font-light leading-[1.02] tracking-[-0.02em]">{step.title}</h3>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ivory/72">{step.body}</p>
            {step.specs.length ? (
              <dl className="mt-7 grid grid-cols-2 gap-4 border-t border-gold/25 pt-5">
                {step.specs.map((spec) => (
                  <div key={spec.label}>
                    <dt className="spec-label text-taupe">{spec.label}</dt>
                    <dd className="mt-1 font-display text-lg">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </div>
        <motion.div className="pointer-events-none absolute inset-0 bg-[#1B0D0C]" style={{ opacity: dim }} />
      </motion.article>
    </div>
  );
}

export default function ProcessStack({ heading, steps }: { heading: SectionHeading; steps: BuildStep[] }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section id="process" data-nav-theme="dark" className="relative bg-chocolate-deep text-ivory">
      <div className="container-x flex flex-col gap-6 pb-6 pt-[clamp(5rem,10vw,9rem)] md:flex-row md:items-end md:justify-between">
        <div>
          <p className="spec-label text-gold">{heading.eyebrow}</p>
          <h2 className="text-display-lg mt-4 max-w-3xl font-display font-light">
            <AccentText text={heading.title} />
          </h2>
        </div>
        {heading.body ? <p className="max-w-sm text-sm leading-relaxed text-ivory/65">{heading.body}</p> : null}
      </div>
      <div ref={ref} className="relative pb-[8vh]">
        {steps.map((s, i) => (
          <Card key={`${s.title}-${i}`} step={s} i={i} total={steps.length} progress={scrollYProgress} />
        ))}
      </div>
    </section>
  );
}
