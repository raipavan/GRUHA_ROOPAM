"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { accentWords, type Discipline } from "@/lib/showcase";
import type { SectionHeading } from "@/lib/types";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Disciplines({ heading, crafts }: { heading: SectionHeading; crafts: Discipline[] }) {
  const [active, setActive] = useState<number | null>(null);

  return (
    <section id="disciplines" data-nav-theme="light" className="relative bg-ivory text-chocolate">
      <div className="container-x pb-12 pt-[clamp(5rem,10vw,9rem)] md:pb-16">
        <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="spec-label text-olive">{heading.eyebrow}</p>
            <h2 className="text-display-lg mt-5 max-w-4xl font-display font-light">
              {accentWords(heading.title).map(({ word, accent }, i) => (
                <span key={`${word}-${i}`} className="mask-line">
                  <motion.span
                    className={accent ? "italic text-gold-deep" : undefined}
                    initial={{ y: "105%" }}
                    whileInView={{ y: "0%" }}
                    viewport={{ once: true, margin: "-12% 0px" }}
                    transition={{ duration: 0.95, delay: i * 0.06, ease: EASE }}
                  >
                    {word}&nbsp;
                  </motion.span>
                </span>
              ))}
            </h2>
          </div>
          {heading.body ? <p className="max-w-sm text-sm leading-relaxed text-chocolate/70">{heading.body}</p> : null}
        </div>
      </div>

      <div className="flex flex-col gap-2 px-2 pb-2 lg:h-[92vh] lg:flex-row" onMouseLeave={() => setActive(null)}>
        {crafts.map((c, i) => {
          const open = active === i;
          const grow = active === null ? 1 : open ? 1.55 : 0.75;
          return (
            <motion.article
              key={`${c.title}-${i}`}
              id={c.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              data-cursor={c.title}
              className="group relative min-h-[88vh] overflow-hidden rounded-[3px] bg-chocolate text-ivory lg:min-h-0"
              animate={{ flexGrow: grow }}
              style={{ flexBasis: 0 }}
              transition={{ duration: 0.9, ease: EASE }}
            >
              <motion.img
                src={c.picture.src}
                srcSet={c.picture.srcSet}
                sizes="(min-width: 1024px) 60vw, 100vw"
                alt={c.picture.alt}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
                animate={{ scale: open ? 1.04 : 1.12 }}
                transition={{ duration: 1.6, ease: EASE }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B0D0C] via-[#1B0D0C]/45 to-[#1B0D0C]/20" />
              <div className="blueprint-grid-dark absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-40" />

              <div className="relative flex h-full flex-col justify-between p-6 md:p-10">
                <div className="flex items-start justify-between">
                  <span className="font-display text-[clamp(3rem,6vw,6rem)] font-light leading-none text-gold/90">
                    {c.number || String(i + 1).padStart(2, "0")}
                  </span>
                  {c.statValue ? (
                    <div className="text-right">
                      <p className="font-display text-3xl">{c.statValue}</p>
                      <p className="spec-label mt-1 text-ivory/60">{c.statLabel}</p>
                    </div>
                  ) : null}
                </div>

                <div className="mt-auto">
                  <h3 className="font-display text-[clamp(2.8rem,1.4rem+4vw,6.5rem)] font-light leading-[0.92] tracking-[-0.03em]">{c.title}</h3>
                  <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ivory/75">{c.body}</p>
                  <ul className="mt-7 grid max-w-xl gap-x-8 border-t border-gold/30 pt-5 sm:grid-cols-2">
                    {c.services.map((s, k) => (
                      <li key={s} className="flex items-baseline gap-3 py-1.5 text-sm text-ivory/90">
                        <span className="spec-label text-gold">{String(k + 1).padStart(2, "0")}</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={c.linkHref || "/services"}
                    className="tap-44 mt-8 inline-flex items-center gap-3 border-b border-gold pb-1 text-[11px] font-bold uppercase tracking-[0.22em] text-gold transition-colors hover:text-gold-bright"
                  >
                    {c.linkLabel} →
                  </Link>
                </div>
              </div>

              {/* detail plate */}
              <motion.div
                className="absolute right-6 top-1/2 hidden w-[15vw] max-w-[220px] -translate-y-1/2 overflow-hidden rounded-[2px] border border-gold/40 shadow-2xl lg:block"
                animate={{ opacity: open ? 1 : 0, y: open ? 0 : 30 }}
                transition={{ duration: 0.7, ease: EASE }}
                aria-hidden="true"
              >
                <img src={c.inset.src} srcSet={c.inset.srcSet} sizes="240px" alt="" loading="lazy" className="aspect-[3/4] w-full object-cover" />
              </motion.div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
