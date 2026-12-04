"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import AccentText from "@/components/ui/AccentText";
import type { Picture } from "@/lib/showcase";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Inner-page opener: a full-screen HD photograph with the page title set
 * large over it. The photo slowly sinks and darkens as the page scrolls.
 */
export default function PageHeader({
  eyebrow,
  title,
  intro,
  picture,
  meta,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  picture: Picture;
  meta?: { label: string; value: string }[];
  children?: ReactNode;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, 1.14]);
  const shade = useTransform(scrollYProgress, [0, 1], [0.35, 0.75]);

  return (
    <section ref={ref} data-nav-theme="dark" className="relative min-h-[88svh] overflow-hidden bg-chocolate-deep text-ivory">
      <motion.img
        src={picture.src}
        srcSet={picture.srcSet}
        sizes="100vw"
        alt={picture.alt}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ y, scale }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.4, ease: EASE }}
      />
      <motion.div className="absolute inset-0 bg-[#1B0D0C]" style={{ opacity: shade }} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#1B0D0C] via-[#1B0D0C]/25 to-[#1B0D0C]/55" />
      <div className="blueprint-grid-dark pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />

      <div className="container-x relative flex min-h-[88svh] flex-col justify-end pb-12 pt-36 md:pb-16">
        <motion.p
          className="spec-label text-gold"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
        >
          {eyebrow}
        </motion.p>
        <motion.h1
          className="mt-5 max-w-[16ch] font-display text-[clamp(2.8rem,1.2rem+5.6vw,7.5rem)] font-light leading-[0.94] tracking-[-0.035em]"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.3, ease: EASE }}
        >
          <AccentText text={title} />
        </motion.h1>

        <motion.div
          className="mt-10 grid gap-8 border-t border-ivory/20 pt-7 md:grid-cols-[1.3fr_1fr] md:items-end"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.6, ease: EASE }}
        >
          {intro ? <p className="max-w-xl text-[15px] leading-relaxed text-ivory/80">{intro}</p> : <span />}
          {meta?.length ? (
            <dl className="flex flex-wrap gap-x-10 gap-y-4 md:justify-end">
              {meta.map((item) => (
                <div key={item.label}>
                  <dt className="spec-label text-ivory/50">{item.label}</dt>
                  <dd className="mt-1 font-display text-2xl">{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </motion.div>
        {children}
      </div>
    </section>
  );
}
