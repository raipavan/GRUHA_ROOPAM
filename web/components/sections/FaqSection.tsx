"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import AccentText from "@/components/ui/AccentText";
import { hdPicture } from "@/lib/showcase";
import type { Faq, SectionHeading } from "@/lib/types";

const EASE = [0.22, 1, 0.36, 1] as const;
const PLATE = hdPicture("suiteTeak");

export default function FaqSection({ heading, faqs }: { heading: SectionHeading; faqs: Faq[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const reduced = useReducedMotion();

  if (!faqs.length) return null;

  return (
    <section id="faq" data-nav-theme="light" className="relative bg-ivory py-[clamp(5rem,10vw,9rem)] text-chocolate">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="spec-label text-olive">{heading.eyebrow}</p>
            <h2 className="text-display-md mt-5 max-w-md font-display font-light">
              <AccentText text={heading.title} accentClass="italic text-gold-deep" />
            </h2>
            {heading.body ? <p className="mt-6 max-w-sm text-sm leading-relaxed text-chocolate/70">{heading.body}</p> : null}

            <figure className="relative mt-10 hidden overflow-hidden rounded-[3px] lg:block">
              <img
                src={PLATE.src}
                srcSet={PLATE.srcSet}
                sizes="(min-width: 1024px) 36vw, 0px"
                alt={PLATE.alt}
                loading="lazy"
                className="aspect-[5/4] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B0D0C]/75 via-transparent to-transparent" />
              <figcaption className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4 text-ivory">
                <span className="font-display text-xl leading-tight">Still deciding?</span>
                <Link
                  href={heading.linkHref || "/contact"}
                  className="tap-44 inline-flex items-center rounded-full bg-gold px-5 text-[10px] font-bold uppercase tracking-[0.2em] text-chocolate transition-colors hover:bg-gold-bright"
                >
                  {heading.linkLabel || "Talk to us"} →
                </Link>
              </figcaption>
            </figure>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="border-b border-chocolate/15">
            {faqs.map((faq, index) => {
              const isOpen = open === index;
              return (
                <div key={faq.question} className="border-t border-chocolate/15">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                    className="group flex w-full cursor-pointer items-start justify-between gap-6 py-6 text-left md:py-7"
                  >
                    <span className="flex items-baseline gap-5">
                      <span className={`spec-label tabular-nums transition-colors ${isOpen ? "text-gold-deep" : "text-taupe"}`}>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`font-display text-[clamp(1.2rem,0.95rem+0.9vw,1.75rem)] font-light leading-snug transition-colors duration-300 ${
                          isOpen ? "text-chocolate" : "text-chocolate/75 group-hover:text-chocolate"
                        }`}
                      >
                        {faq.question}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`relative mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all duration-500 ${
                        isOpen ? "rotate-45 border-gold bg-gold text-chocolate" : "border-chocolate/25 text-chocolate group-hover:border-gold"
                      }`}
                    >
                      <span className="absolute h-px w-3.5 bg-current" />
                      <span className="absolute h-3.5 w-px bg-current" />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        id={`faq-panel-${index}`}
                        key="panel"
                        initial={reduced ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-2xl pb-8 pl-10 pr-12 text-[15px] leading-relaxed text-chocolate/70">{faq.answer}</p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
