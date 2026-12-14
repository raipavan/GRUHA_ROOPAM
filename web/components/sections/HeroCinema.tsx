"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { accentWords, largestSrc, type ShowcaseContent } from "@/lib/showcase";
import { DESKTOP_QUERY, REDUCED_QUERY, useMediaQuery } from "@/lib/useMedia";
import { scrollToTarget } from "@/lib/scroll";

const EASE = [0.22, 1, 0.36, 1] as const;
const SLIDE_MS = 6500;

function Word({ text, delay, className }: { text: string; delay: number; className?: string }) {
  return (
    <span className={`inline-flex overflow-hidden pb-[0.06em] ${className ?? ""}`} aria-hidden="true">
      {text.split("").map((ch, i) => (
        <motion.span
          key={`${ch}-${i}`}
          className="inline-block"
          initial={{ y: "105%" }}
          animate={{ y: "0%" }}
          transition={{ duration: 1.2, delay: delay + i * 0.045, ease: EASE }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

export default function HeroCinema({ content, h1Override }: { content: ShowcaseContent; h1Override?: string }) {
  const slides = content.heroSlides;
  const ref = useRef<HTMLElement | null>(null);
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const reduced = useMediaQuery(REDUCED_QUERY);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Auto-advance; restart the timer whenever the slide changes by hand.
  useEffect(() => {
    if (reduced || paused || slides.length < 2) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [index, reduced, paused, slides.length]);

  // Warm the next frame so every change is instant and sharp.
  useEffect(() => {
    const upcoming = slides[(index + 1) % slides.length]?.picture;
    if (!upcoming) return;
    const next = new Image();
    next.src = desktop ? largestSrc(upcoming) : upcoming.src;
  }, [index, desktop, slides]);

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // Full-bleed photograph draws in to a framed "plate" between the words.
  const inset = useTransform(p, [0.05, 0.7], desktop ? [0, 1] : [0, 0.6]);
  const clipPath = useTransform(inset, (t) =>
    desktop
      ? `inset(${t * 15}% ${t * 31}% ${t * 15}% ${t * 31}% round ${t * 6}px)`
      : `inset(${t * 16}% ${t * 7}% ${t * 30}% ${t * 7}% round ${t * 6}px)`,
  );
  const imgScale = useTransform(p, [0, 0.7], [1, 1.12]);
  const shade = useTransform(p, [0, 0.5], [0.55, 0.2]);
  const copyOpacity = useTransform(p, [0, 0.18], [1, 0]);
  const copyY = useTransform(p, [0, 0.18], [0, -40]);
  const wordY = useTransform(p, [0.05, 0.7], desktop ? ["25vh", "0vh"] : ["0vh", "0vh"]);
  const wordScale = useTransform(p, [0.05, 0.7], desktop ? [1, 0.68] : [1, 1]);
  const spreadL = useTransform(p, [0.1, 0.7], desktop ? ["0vw", "-26vw"] : ["0vw", "0vw"]);
  const spreadR = useTransform(p, [0.1, 0.7], desktop ? ["0vw", "26vw"] : ["0vw", "0vw"]);
  const lines = useTransform(p, [0.45, 0.8], [0, 1]);
  const figOpacity = useTransform(p, [0.55, 0.8], [0, 1]);
  const mobileWordOpacity = useTransform(p, [0, 0.4], [1, 0]);

  const slide = slides[index] ?? slides[0];
  if (!slide) return null;

  return (
    <section
      ref={ref}
      id="top"
      data-nav-theme="dark"
      aria-label="Griha Roopam — construction and interiors"
      className={`relative bg-chocolate-deep text-ivory ${reduced ? "" : desktop ? "h-[260vh]" : "h-[170vh]"}`}
    >
      <div className="h-screen-d sticky top-0 overflow-hidden">
        {/* blueprint hairlines that frame the plate */}
        <motion.div className="pointer-events-none absolute inset-0 hidden lg:block" style={{ opacity: lines }} aria-hidden="true">
          <div className="absolute inset-x-0 top-[15%] h-px bg-gold/25" />
          <div className="absolute inset-x-0 bottom-[15%] h-px bg-gold/25" />
          <div className="absolute inset-y-0 left-[31%] w-px bg-gold/25" />
          <div className="absolute inset-y-0 right-[31%] w-px bg-gold/25" />
          <div className="blueprint-grid-dark absolute inset-0 opacity-40" />
        </motion.div>

        {/* the photograph */}
        <motion.div className="absolute inset-0 overflow-hidden will-change-[clip-path]" style={{ clipPath }}>
          <motion.div className="absolute inset-0" style={{ scale: imgScale }}>
            <AnimatePresence initial={false}>
              <motion.img
                key={`${index}-${slide.title}`}
                src={slide.picture.src}
                srcSet={slide.picture.srcSet}
                sizes="100vw"
                alt={slide.picture.alt}
                fetchPriority={index === 0 ? "high" : "auto"}
                className="absolute inset-0 h-full w-full object-cover"
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ opacity: { duration: 1.4, ease: EASE }, scale: { duration: SLIDE_MS / 1000 + 1.5, ease: "linear" } }}
              />
            </AnimatePresence>
          </motion.div>
          <motion.div className="absolute inset-0 bg-[#1B0D0C]" style={{ opacity: shade }} />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#1B0D0C]/85 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#1B0D0C]/70 to-transparent" />
        </motion.div>

        {/* opening copy */}
        <motion.div className="container-x absolute inset-x-0 top-[13vh] z-10 md:top-[18vh] lg:top-[20vh]" style={{ opacity: copyOpacity, y: copyY }}>
          <motion.p
            className="spec-label text-gold"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
          >
            {content.cinemaEyebrow}
          </motion.p>
          <h1 className="mt-5 max-w-[17ch] font-display text-[clamp(2.1rem,1.2rem+2.9vw,4.4rem)] font-light leading-[1.02] tracking-[-0.025em]">
            <span className="sr-only">Griha Roopam — </span>
            {accentWords(h1Override || content.cinemaTitle).map(({ word, accent }, i) => (
              <span key={`${word}-${i}`} className="mask-line">
                <motion.span
                  className={accent ? "italic text-gold" : undefined}
                  initial={{ y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1, delay: 0.45 + i * 0.05, ease: EASE }}
                >
                  {word}&nbsp;
                </motion.span>
              </span>
            ))}
          </h1>
        </motion.div>

        {/* giant wordmark — parts around the plate on desktop */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 z-[5] flex select-none justify-center font-display font-light leading-[0.8] tracking-[-0.045em] text-ivory max-lg:bottom-[230px] sm:max-lg:bottom-[190px] max-lg:flex-col max-lg:items-start max-lg:px-5 lg:top-1/2 lg:-translate-y-1/2"
          style={desktop ? { y: wordY, scale: wordScale } : { opacity: mobileWordOpacity }}
        >
          <motion.span className="block text-[17vw] sm:text-[18vw] lg:text-[13.5vw]" style={{ x: spreadL }}>
            <Word text="Griha" delay={0.2} />
          </motion.span>
          <motion.span className="block text-[17vw] sm:text-[18vw] lg:ml-[2.5vw] lg:text-[13.5vw]" style={{ x: spreadR }}>
            <Word text="Roopam" delay={0.42} className="italic text-gold" />
          </motion.span>
        </motion.div>

        {/* figure caption + bottom CTAs + slide controls */}
        <div className="container-x absolute inset-x-0 bottom-5 z-20 flex flex-col gap-3 md:bottom-9 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-end lg:gap-6">
          <div className="hidden min-w-0 lg:block">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${index}-${slide.title}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <p className="spec-label text-gold">
                  Fig. {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
                  {slide.category ? ` · ${slide.category}` : ""}
                </p>
                <p className="mt-1 font-display text-lg">
                  {slide.title} {slide.place ? <span className="text-ivory/55">— {slide.place}</span> : null}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
          <motion.div
            style={{ opacity: copyOpacity }}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.0, ease: EASE }}
            className="flex flex-wrap items-center gap-2.5 sm:gap-3 lg:justify-self-center"
          >
            <Link
              href={content.cinemaPrimaryHref || "/contact"}
              data-cursor="Book"
              className="tap-44 inline-flex items-center gap-3 rounded-full bg-gold px-5 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-chocolate shadow-[0_12px_32px_-12px_rgba(205,146,74,0.8)] transition-colors hover:bg-gold-bright sm:px-7 sm:py-4 sm:text-[11px]"
            >
              {content.cinemaPrimaryLabel} →
            </Link>
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("disciplines");
                if (el) scrollToTarget(el);
              }}
              className="tap-44 inline-flex items-center rounded-full border border-ivory/35 bg-[#1B0D0C]/40 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-ivory backdrop-blur-sm transition-colors hover:border-gold hover:text-gold sm:px-7 sm:py-4 sm:text-[11px]"
            >
              {content.cinemaSecondaryLabel}
            </button>
          </motion.div>
          <div className="ml-auto flex items-center gap-1.5 lg:justify-self-end" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            {slides.map((s, i) => (
              <button
                key={`${i}-${s.title}`}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show ${s.title}`}
                aria-current={i === index}
                className="group flex h-11 w-8 items-center md:w-12"
              >
                <span className="relative block h-px w-full overflow-hidden bg-ivory/30">
                  {i === index ? (
                    <motion.span
                      key={`${i}-${index}-${paused}`}
                      className="absolute inset-y-0 left-0 w-full origin-left bg-gold"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: paused || reduced ? 0 : SLIDE_MS / 1000, ease: "linear" }}
                    />
                  ) : null}
                  {i < index ? <span className="absolute inset-0 bg-ivory/70" /> : null}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* plate caption once framed */}
        <motion.p
          className="spec-label pointer-events-none absolute bottom-[10%] left-1/2 hidden -translate-x-1/2 text-ivory/60 lg:block"
          style={{ opacity: figOpacity }}
        >
          {content.cinemaPlateCaption}
        </motion.p>
      </div>
    </section>
  );
}
