"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Reveal from "@/components/ui/Reveal";
import type { Faq, SectionHeading } from "@/lib/types";

export default function FaqSection({
  heading,
  faqs,
}: {
  heading: SectionHeading;
  faqs: Faq[];
}) {
  const [open, setOpen] = useState<number | null>(0);
  const reduced = useReducedMotion();

  if (!faqs.length) return null;

  return (
    <section id="faq" className="border-t border-line bg-ivory py-20 md:py-28">
      <div className="container-x grid gap-12 md:grid-cols-12 md:gap-16">
        <div className="md:col-span-4">
          <Reveal>
            <p className="eyebrow">{heading.eyebrow}</p>
            <h2 className="mt-5 max-w-sm font-display text-4xl leading-[1.02] text-chocolate md:text-5xl">
              {heading.title}
            </h2>
            {heading.body ? (
              <p className="mt-5 max-w-xs text-sm leading-relaxed text-taupe-deep">
                {heading.body}
              </p>
            ) : null}
          </Reveal>
        </div>

        <div className="md:col-span-8">
          <Reveal delay={0.1}>
            <div className="border-b border-line">
              {faqs.map((faq, index) => {
                const isOpen = open === index;

                return (
                  <div key={faq.question} className="border-t border-line">
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${index}`}
                      className="group flex w-full cursor-pointer items-start justify-between gap-6 py-5 text-left"
                    >
                      <span className="flex items-start gap-4">
                        <span className="mt-1 hidden text-[10px] font-semibold tabular-nums tracking-[0.16em] text-gold-deep/70 sm:block">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`font-display text-xl leading-snug transition-colors duration-300 md:text-2xl ${
                            isOpen ? "text-chocolate" : "text-chocolate/85 group-hover:text-chocolate"
                          }`}
                        >
                          {faq.question}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-sm leading-none transition-all duration-300 ${
                          isOpen
                            ? "rotate-45 border-gold bg-gold/15 text-gold-deep"
                            : "border-gold/45 text-gold-deep group-hover:border-gold group-hover:bg-gold/10"
                        }`}
                      >
                        +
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
                          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="max-w-2xl pb-6 pr-10 text-sm leading-relaxed text-taupe-deep sm:pl-8">
                            {faq.answer}
                          </p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
