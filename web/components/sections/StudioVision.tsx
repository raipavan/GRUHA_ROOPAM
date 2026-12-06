"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useScroll, useTransform, type MotionValue } from "framer-motion";
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import type { LuxeHomeContent } from "@/lib/spaceTypes";
import { REDUCED_QUERY, useMediaQuery } from "@/lib/useMedia";

/** A word that brightens from taupe to chocolate as the paragraph scrolls by. */
function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <span className="relative mr-[0.25em] inline-block">
      <motion.span style={{ opacity }}>{children}</motion.span>
    </span>
  );
}

export default function StudioVision({ content, image, srcSet }: { content: LuxeHomeContent; image: string; srcSet?: string }) {
  const textRef = useRef<HTMLParagraphElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const reduced = useMediaQuery(REDUCED_QUERY);

  const { scrollYProgress: textProgress } = useScroll({ target: textRef, offset: ["start 85%", "end 45%"] });
  const mediaProgress = useMotionValue(0);
  useEffect(() => {
    if (reduced) {
      mediaProgress.set(1);
      return;
    }
    const update = () => {
      const el = mediaRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = window.innerHeight + rect.height;
      const p = total > 0 ? Math.min(1, Math.max(0, (window.innerHeight - rect.top) / total)) : 0;
      mediaProgress.set(p);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [reduced, mediaProgress]);

  const clip = useTransform(mediaProgress, [0, 0.28], ["inset(10% 10% 10% 10% round 2px)", "inset(0% 0% 0% 0% round 2px)"]);
  const imageScale = useTransform(mediaProgress, [0, 1], [1.18, 1.02]);
  const captionOpacity = useTransform(mediaProgress, [0.24, 0.34], [0, 1]);
  const captionY = useTransform(mediaProgress, [0.24, 0.38], [18, 0]);

  const words = content.visionTitle.split(" ");
  const bodyWords = content.visionBody.split(" ");

  return (
    <section data-nav-theme="light" className="relative overflow-hidden bg-ivory py-[clamp(6rem,14vw,12rem)] text-chocolate">
      <div className="blueprint-grid-dark pointer-events-none absolute inset-0 opacity-60" />
      <div className="container-x relative">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <p className="spec-label text-gold-deep">{content.visionEyebrow}</p>
            <div className="mt-6 hidden h-px w-24 bg-gold lg:block" />
          </div>
          <div className="lg:col-span-9">
            <h2 className="text-display-lg font-display font-light">
              {words.map((word, i) => (
                <span key={`${word}-${i}`} className="mask-line">
                  <motion.span
                    initial={{ y: "105%" }}
                    whileInView={{ y: "0%" }}
                    viewport={{ once: true, margin: "-12% 0px" }}
                    transition={{ duration: 1, delay: i * 0.045, ease: [0.22, 1, 0.36, 1] }}
                    className={word.includes("structure") || word.includes("soul") ? "italic text-gold-deep" : undefined}
                  >
                    {word}&nbsp;
                  </motion.span>
                </span>
              ))}
            </h2>
            <p ref={textRef} className="mt-12 max-w-3xl font-display text-[clamp(1.25rem,0.9rem+1vw,1.9rem)] font-light leading-[1.45]">
              {bodyWords.map((word, i) => {
                const start = i / bodyWords.length;
                return (
                  <Word key={`${word}-${i}`} progress={textProgress} range={[start, Math.min(1, start + 0.12)]}>
                    {word}
                  </Word>
                );
              })}
            </p>
          </div>
        </div>

        {/* stats */}
        <dl className="mt-[clamp(4rem,8vw,7rem)] grid grid-cols-2 border-t border-chocolate/15 lg:grid-cols-4">
          {content.visionPoints.map((point, i) => (
            <motion.div
              key={point.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ duration: 0.9, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className={`border-chocolate/15 py-8 pr-4 ${i % 2 === 1 ? "pl-4 lg:pl-8" : ""} ${i > 0 ? "lg:border-l lg:pl-8" : ""} ${i === 1 ? "border-l" : ""} ${i === 3 ? "border-l" : ""} ${i >= 2 ? "border-t lg:border-t-0" : ""}`}
            >
              <dd className="font-display text-[clamp(2.6rem,1.6rem+3vw,5rem)] font-light leading-none tracking-[-0.03em]">{point.value}</dd>
              <dt className="spec-label mt-4 text-taupe">{point.label}</dt>
            </motion.div>
          ))}
        </dl>

        {/* clip-reveal cinematic image */}
        <div ref={mediaRef} className="relative mt-[clamp(4rem,8vw,7rem)] aspect-[4/5] overflow-hidden sm:aspect-[16/9]">
          <motion.div className="absolute inset-0 overflow-hidden bg-chocolate" style={reduced ? undefined : { clipPath: clip }}>
            <motion.img
              src={image.includes("-1280.webp") ? image.replace("-1280.webp", "-1920.webp") : image}
              srcSet={srcSet ?? luxSrcSetFromUrl(image)}
              sizes="100vw"
              alt={content.visionAlt || "Double-height lounge with a marble fireplace wall and a floating timber stair"}
              loading="lazy"
              className="h-full w-full object-cover"
              style={reduced ? undefined : { scale: imageScale }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-chocolate/80 via-chocolate/20 to-transparent" />
          </motion.div>
          <motion.div
            style={reduced ? undefined : { opacity: captionOpacity, y: captionY }}
            className="pointer-events-none absolute bottom-6 left-6 right-6 z-10 flex items-end justify-between gap-6 text-ivory md:bottom-12 md:left-12 md:right-12"
          >
            <p className="max-w-md font-display text-[clamp(1.5rem,1rem+1.6vw,2.75rem)] font-light leading-tight">
              {content.visionCaption}
            </p>
            <p className="spec-label hidden text-right text-gold md:block">{content.visionTag}</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
