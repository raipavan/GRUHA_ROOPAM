"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  HERO_POSTER,
  HERO_SHOTS,
  HERO_STAGES,
  HERO_VIDEO,
  type HeroShot,
  stageIndexForProgress,
} from "@/lib/heroFrames";

const FINAL_STILL = HERO_SHOTS[HERO_SHOTS.length - 1].src;

const SCRUB_FACTOR = 0.085;
const SETTLE_EPSILON = 0.0002;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const smoothstep = (edge0: number, edge1: number, value: number) => {
  if (edge1 <= edge0) return value >= edge1 ? 1 : 0;
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const shotLocalT = (shot: HeroShot, progress: number) => {
  const span = Math.max(0.001, shot.end - shot.start);
  return clamp01((progress - shot.start) / span);
};

function shotIndexForProgress(progress: number): number {
  const p = clamp01(progress);
  for (let index = HERO_SHOTS.length - 1; index >= 0; index -= 1) {
    if (p >= HERO_SHOTS[index].start) return index;
  }
  return 0;
}

export default function ConstructionSequence({
  poster = HERO_POSTER,
  video = HERO_VIDEO,
}: {
  poster?: string;
  video?: string;
} = {}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);
  const fadeRef = useRef<HTMLDivElement | null>(null);

  const targetProgressRef = useRef(0);
  const displayedProgressRef = useRef(0);

  const [stage, setStage] = useState(0);
  const [frameReady, setFrameReady] = useState(false);
  const [stillsFailed, setStillsFailed] = useState(false);

  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;

    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    gsap.registerPlugin(ScrollTrigger);

    const images = new Map<number, HTMLImageElement>();
    const pending = new Set<HTMLImageElement>();

    let disposed = false;
    let raf = 0;
    let lastImage: HTMLImageElement | null = null;
    let drawnProgress = -1;
    let shownStage = -1;
    let firstFrameDrawn = false;

    setFrameReady(false);
    setStillsFailed(false);
    context.clearRect(0, 0, canvas.width, canvas.height);

    const drawShot = (
      image: HTMLImageElement,
      shot: HeroShot,
      localT: number,
      alpha: number,
      width: number,
      height: number,
    ) => {
      if (image.naturalWidth === 0 || image.naturalHeight === 0 || alpha <= 0) return;

      const zoom = shot.z0 + (shot.z1 - shot.z0) * localT;
      const coverScale = Math.max(width / image.naturalWidth, height / image.naturalHeight) * zoom;
      const drawWidth = image.naturalWidth * coverScale;
      const drawHeight = image.naturalHeight * coverScale;
      const offsetX = (width - drawWidth) / 2 + shot.dx * width * localT;
      const offsetY = (height - drawHeight) / 2 + shot.dy * height * localT;

      context.globalAlpha = alpha;
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
    };

    const drawProgress = (progress: number, force = false) => {
      const p = clamp01(progress);
      const cssWidth = canvas.clientWidth;
      const cssHeight = canvas.clientHeight;
      if (cssWidth === 0 || cssHeight === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(cssWidth * dpr));
      const height = Math.max(1, Math.round(cssHeight * dpr));

      const resized = canvas.width !== width || canvas.height !== height;
      if (resized) {
        canvas.width = width;
        canvas.height = height;
      } else if (!force && Math.abs(p - drawnProgress) <= 0.00015) {
        return;
      }

      const activeIdx = shotIndexForProgress(p);
      const activeShot = HERO_SHOTS[activeIdx];
      const activeImg = images.get(activeIdx) ?? lastImage;
      if (!activeImg || activeImg.naturalWidth === 0 || activeImg.naturalHeight === 0) return;

      context.clearRect(0, 0, width, height);

      let blended = false;

      if (activeIdx > 0) {
        const prevIdx = activeIdx - 1;
        const prevShot = HERO_SHOTS[prevIdx];
        const prevImg = images.get(prevIdx);
        const halfBlend = Math.min(
          0.016,
          (prevShot.end - prevShot.start) * 0.35,
          (activeShot.end - activeShot.start) * 0.35,
        );
        const cut = activeShot.start;
        if (prevImg && prevImg.naturalWidth > 0 && p < cut + halfBlend) {
          const mix = smoothstep(cut - halfBlend, cut + halfBlend, p);
          drawShot(prevImg, prevShot, shotLocalT(prevShot, p), 1, width, height);
          drawShot(activeImg, activeShot, shotLocalT(activeShot, p), mix, width, height);
          blended = true;
        }
      }

      if (!blended && activeIdx < HERO_SHOTS.length - 1) {
        const nextIdx = activeIdx + 1;
        const nextShot = HERO_SHOTS[nextIdx];
        const nextImg = images.get(nextIdx);
        const halfBlend = Math.min(
          0.016,
          (activeShot.end - activeShot.start) * 0.35,
          (nextShot.end - nextShot.start) * 0.35,
        );
        const cut = nextShot.start;
        if (nextImg && nextImg.naturalWidth > 0 && p > cut - halfBlend) {
          const mix = smoothstep(cut - halfBlend, cut + halfBlend, p);
          drawShot(activeImg, activeShot, shotLocalT(activeShot, p), 1, width, height);
          drawShot(nextImg, nextShot, shotLocalT(nextShot, p), mix, width, height);
          blended = true;
        }
      }

      if (!blended) {
        drawShot(activeImg, activeShot, shotLocalT(activeShot, p), 1, width, height);
      }

      context.globalAlpha = 1;
      drawnProgress = p;

      if (!firstFrameDrawn) {
        firstFrameDrawn = true;
        setFrameReady(true);
      }
    };

    const applyProgress = (progress: number) => {
      const p = clamp01(progress);

      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      if (pctRef.current) {
        pctRef.current.textContent = String(Math.round(p * 100)).padStart(2, "0");
      }
      if (fadeRef.current) {
        fadeRef.current.style.opacity = String(smoothstep(0.95, 1, p) * 0.55);
      }

      const nextStage = stageIndexForProgress(p);
      if (nextStage !== shownStage) {
        shownStage = nextStage;
        setStage(nextStage);
      }

      drawProgress(p);
    };

    const tick = () => {
      raf = 0;
      if (disposed) return;

      const target = targetProgressRef.current;
      const displayed = displayedProgressRef.current;
      const delta = target - displayed;
      const next = Math.abs(delta) <= SETTLE_EPSILON ? target : displayed + delta * SCRUB_FACTOR;

      displayedProgressRef.current = next;
      applyProgress(next);

      if (Math.abs(target - next) > SETTLE_EPSILON) {
        raf = requestAnimationFrame(tick);
      }
    };

    const requestTick = () => {
      if (!disposed && raf === 0) raf = requestAnimationFrame(tick);
    };

    const loadShot = (index: number) => {
      const image = new Image();
      image.decoding = "async";
      image.onload = () => {
        pending.delete(image);
        if (disposed) return;
        images.set(index, image);
        if (lastImage === null) lastImage = image;
        const currentIdx = shotIndexForProgress(displayedProgressRef.current);
        if (index === 0 || Math.abs(index - currentIdx) <= 1 || !firstFrameDrawn) {
          drawProgress(displayedProgressRef.current, true);
        }
      };
      image.onerror = () => {
        pending.delete(image);
        if (index === 0) setStillsFailed(true);
      };
      pending.add(image);
      image.src = HERO_SHOTS[index].src;
    };

    loadShot(0);
    for (let index = 1; index < HERO_SHOTS.length; index += 1) {
      loadShot(index);
    }

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        targetProgressRef.current = self.progress;
        requestTick();
      },
    });

    targetProgressRef.current = trigger.progress;
    displayedProgressRef.current = trigger.progress;
    applyProgress(trigger.progress);

    const refresh = () => ScrollTrigger.refresh();
    const handleResize = () => drawProgress(displayedProgressRef.current, true);

    window.addEventListener("load", refresh);
    window.addEventListener("resize", handleResize);

    return () => {
      disposed = true;
      if (raf !== 0) cancelAnimationFrame(raf);
      trigger.kill();
      window.removeEventListener("load", refresh);
      window.removeEventListener("resize", handleResize);
      pending.forEach((image) => {
        image.onload = null;
        image.onerror = null;
        image.removeAttribute("src");
      });
      pending.clear();
      images.clear();
      lastImage = null;
    };
  }, [reduced]);

  if (reduced) {
    const finalStage = HERO_STAGES[HERO_STAGES.length - 1];

    return (
      <section
        aria-label="Construction sequence: from bare site to finished home"
        className="relative flex min-h-screen items-end overflow-hidden bg-chocolate-deep pb-16 pt-28"
      >
        <h1 className="sr-only">
          Griha Roopam — architecture, construction and interiors in Hyderabad
        </h1>
        <img
          src={FINAL_STILL}
          alt="A completed Griha Roopam residence"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
          onError={(event) => {
            const image = event.currentTarget;
            if (!image.src.endsWith(poster)) image.src = poster;
          }}
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#1B0D0C]/75 via-[#2C1614]/30 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#1B0D0C]/90 via-[#2C1614]/50 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(27,13,12,0.82)_0%,rgba(44,22,20,0.42)_38%,transparent_68%)]" />

        <div className="container-x relative z-10">
          <div className="pointer-events-auto max-w-xl rounded-2xl border border-gold/30 border-l-2 border-l-gold bg-[#241110]/72 px-6 py-6 shadow-[0_18px_48px_rgba(18,8,7,0.55)] backdrop-blur-md md:px-8 md:py-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-chocolate/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-bright">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              {finalStage.kicker}
            </p>
            <h2 className="mt-4 font-display text-4xl font-medium leading-[1.02] text-[#FFFDF9] [text-shadow:0_2px_16px_rgba(18,8,7,0.8)] md:text-6xl">
              {finalStage.title}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory/95 md:text-base">
              {finalStage.body}
            </p>
          </div>
          <div className="mt-8 h-[3px] w-full max-w-md bg-ivory/20">
            <div className="h-[3px] w-full bg-gold shadow-[0_0_12px_rgba(205,146,74,0.8)]" />
          </div>
          <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.2em] text-ivory/85">
            Site to home · 06 stages
          </p>
        </div>
      </section>
    );
  }

  const activeStage = HERO_STAGES[stage] ?? HERO_STAGES[0];

  return (
    <section
      ref={sectionRef}
      aria-label="Construction sequence: from bare site to finished home"
      className="relative h-[520vh] bg-chocolate-deep md:h-[640vh]"
    >
      <h1 className="sr-only">
        Griha Roopam — architecture, construction and interiors in Hyderabad
      </h1>
      <div className="sticky top-0 h-screen overflow-hidden bg-chocolate-deep">
        <img
          src={poster}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          loading="eager"
          draggable={false}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            frameReady ? "opacity-0" : "opacity-100"
          }`}
        />

        {!frameReady && stillsFailed ? (
          <video
            src={video}
            poster={poster}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}

        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        />

        {/* legibility gradients */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#1B0D0C]/75 via-[#2C1614]/30 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#1B0D0C]/90 via-[#2C1614]/50 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(27,13,12,0.82)_0%,rgba(44,22,20,0.42)_38%,transparent_68%)]" />

        {/* copy overlay */}
        <div className="pointer-events-none absolute inset-0 z-20">
          <div className="container-x flex h-full flex-col justify-end pb-24 pt-28 md:pb-28">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStage.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-auto max-w-xl rounded-2xl border border-gold/30 border-l-2 border-l-gold bg-[#241110]/72 px-6 py-6 shadow-[0_18px_48px_rgba(18,8,7,0.55)] backdrop-blur-md md:px-8 md:py-7"
              >
                <p className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-chocolate/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-bright">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  {activeStage.kicker}
                </p>
                <h2 className="mt-4 font-display text-4xl font-medium leading-[1.02] text-[#FFFDF9] [text-shadow:0_2px_16px_rgba(18,8,7,0.8)] md:text-6xl">
                  {activeStage.title}
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory/95 md:text-base">
                  {activeStage.body}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* progress rail */}
        <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#1B0D0C]/90 via-[#1B0D0C]/65 to-transparent pt-5">
          <div className="container-x flex items-end justify-between gap-6 pb-5">
            <div className="hidden items-center gap-3 md:flex lg:gap-4">
              {HERO_STAGES.map((item, index) => (
                <span
                  key={item.id}
                  className={`text-[10px] uppercase tracking-[0.18em] transition-all duration-500 ${
                    stage === index
                      ? "rounded-full border border-gold/55 bg-gold/20 px-2.5 py-1 font-semibold text-gold-bright"
                      : "px-1 py-1 text-ivory/75"
                  }`}
                >
                  <span className="mr-2 tabular-nums">{item.number}</span>
                  {item.label}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em]">
              <span className="font-medium text-ivory/90">Scroll to build</span>
              <span className="font-semibold tabular-nums text-gold-bright">
                <span ref={pctRef}>00</span>%
              </span>
            </div>
          </div>
          <div className="h-[3px] w-full bg-ivory/20">
            <div
              ref={barRef}
              className="h-[3px] origin-left bg-gold shadow-[0_0_12px_rgba(205,146,74,0.8)]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>

        <div ref={fadeRef} className="pointer-events-none absolute inset-0 z-40 bg-ivory opacity-0" />
      </div>
    </section>
  );
}
