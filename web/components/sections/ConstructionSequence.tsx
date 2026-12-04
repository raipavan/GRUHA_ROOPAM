"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  HERO_POSTER,
  HERO_POSTER_MOBILE,
  HERO_SHOTS,
  HERO_VIDEO,
  HERO_VIDEO_MOBILE,
  heroStillSrc,
  mergeHeroStages,
  stageIndexForProgress,
} from "@/lib/heroFrames";
import type { HomeContent } from "@/lib/types";

const FINAL_STILL = HERO_SHOTS[HERO_SHOTS.length - 1].src;
const FINAL_STILL_MOBILE = heroStillSrc(FINAL_STILL, true);

/** Per-frame easing for the canvas fallback. */
const FRAME_SCRUB_FACTOR = 0.085;
/** Per-frame easing for the video scrub (slightly quicker so seeks keep up). */
const VIDEO_SCRUB_FACTOR = 0.16;
const SETTLE_EPSILON = 0.0002;
/** Minimum gap between `currentTime` writes, in seconds. */
const SEEK_STEP = 0.02;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const smoothstep = (edge0: number, edge1: number, value: number) => {
  if (edge1 <= edge0) return value >= edge1 ? 1 : 0;
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const shotLocalT = (shot: (typeof HERO_SHOTS)[number], progress: number) => {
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

/**
 * Safari/iOS historically render scroll-seeks on a paused video unevenly. The
 * still sequence is a tiny payload (11 images) and perfectly smooth there.
 */
function shouldUseFrameFallback(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isSafari =
    /Safari/i.test(ua) && !/Chrome|Chromium|Android|Edg|OPR|Firefox/i.test(ua);
  return isIOS || isSafari;
}

/**
 * Canvas fallback: draws the 11 high-resolution stills with the same zoom/pan
 * treatment the master video was built from. Only rendered when video scrubbing
 * is unavailable.
 */
function FrameSequence({
  sectionRef,
  onFirstFrame,
}: {
  sectionRef: RefObject<HTMLElement | null>;
  onFirstFrame: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const images = new Map<number, HTMLImageElement>();
    const pending = new Set<HTMLImageElement>();
    // Phones get the 960 px stills: same picture, a third of the payload.
    const useMobileStills = window.matchMedia("(max-width: 767px)").matches;
    let lastImage: HTMLImageElement | null = null;
    let drawnProgress = -1;
    let firstFrameDrawn = false;
    let disposed = false;
    let raf = 0;
    let target = 0;
    let displayed = 0;

    const drawShot = (
      image: HTMLImageElement,
      shot: (typeof HERO_SHOTS)[number],
      localT: number,
      alpha: number,
      width: number,
      height: number,
    ) => {
      const zoom = shot.z0 + (shot.z1 - shot.z0) * localT;
      const coverScale =
        Math.max(width / image.naturalWidth, height / image.naturalHeight) * zoom;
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

      // Cap at 1 on the fallback path: the stills are 1920 px wide, so a
      // larger backing store only magnifies softness.
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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
        onFirstFrame();
      }
    };

    const tick = () => {
      raf = 0;
      if (disposed) return;
      const delta = target - displayed;
      const next =
        Math.abs(delta) <= SETTLE_EPSILON ? target : displayed + delta * FRAME_SCRUB_FACTOR;
      displayed = next;
      drawProgress(next);
      if (Math.abs(target - next) > SETTLE_EPSILON) raf = requestAnimationFrame(tick);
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
        const currentIdx = shotIndexForProgress(displayed);
        if (index === 0 || Math.abs(index - currentIdx) <= 1 || !firstFrameDrawn) {
          drawProgress(displayed, true);
        }
      };
      image.onerror = () => {
        pending.delete(image);
      };
      pending.add(image);
      image.src = heroStillSrc(HERO_SHOTS[index].src, useMobileStills);
    };

    loadShot(0);
    for (let index = 1; index < HERO_SHOTS.length; index += 1) loadShot(index);

    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        target = self.progress;
        requestTick();
      },
    });

    target = trigger.progress;
    displayed = trigger.progress;
    drawProgress(trigger.progress);

    const handleResize = () => drawProgress(displayed, true);
    window.addEventListener("resize", handleResize);

    return () => {
      disposed = true;
      if (raf !== 0) cancelAnimationFrame(raf);
      trigger.kill();
      window.removeEventListener("resize", handleResize);
      pending.forEach((image) => {
        image.onload = null;
        image.onerror = null;
        image.removeAttribute("src");
      });
      pending.clear();
      images.clear();
    };
  }, [sectionRef, onFirstFrame]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}

export default function ConstructionSequence({
  home,
  poster = HERO_POSTER,
  video = HERO_VIDEO,
  videoMobile = HERO_VIDEO_MOBILE,
}: {
  home: HomeContent;
  poster?: string;
  video?: string;
  videoMobile?: string;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);
  const fadeRef = useRef<HTMLDivElement | null>(null);
  const progressHandlerRef = useRef<((progress: number) => void) | null>(null);
  const targetProgressRef = useRef(0);

  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [useFrames, setUseFrames] = useState(false);
  const [mediaReady, setMediaReady] = useState(false);

  // Decide the render path once, before the video effect runs.
  useEffect(() => {
    if (shouldUseFrameFallback()) setUseFrames(true);
  }, []);

  // Pick the desktop or mobile encode before the scrub effect seeks anything.
  // The src is assigned imperatively so a phone never downloads the 1920 file.
  useEffect(() => {
    // Safari/iOS will switch to the stills canvas, so don't download a video
    // that is about to be unmounted (it used to cost phones ~5 MB).
    if (reduced || useFrames || shouldUseFrameFallback()) return;
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const useMobile = window.matchMedia("(max-width: 767px)").matches;
    const nextSrc = useMobile ? videoMobile : video;
    videoEl.setAttribute(
      "poster",
      useMobile && poster === HERO_POSTER ? HERO_POSTER_MOBILE : poster,
    );
    if (videoEl.getAttribute("src") !== nextSrc) {
      videoEl.src = nextSrc;
      videoEl.load();
    }
  }, [reduced, useFrames, video, videoMobile]);

  // Scroll progress drives the HUD, captions and whichever renderer is active.
  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const progress = self.progress;
        targetProgressRef.current = progress;

        if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
        if (pctRef.current) {
          pctRef.current.textContent = String(Math.round(progress * 100)).padStart(2, "0");
        }
        if (fadeRef.current) {
          fadeRef.current.style.opacity = String(smoothstep(0.95, 1, progress) * 0.24);
        }

        setStage((current) => {
          const next = stageIndexForProgress(progress);
          return current === next ? current : next;
        });

        progressHandlerRef.current?.(progress);
      },
    });

    targetProgressRef.current = trigger.progress;
    if (pctRef.current) {
      pctRef.current.textContent = String(Math.round(trigger.progress * 100)).padStart(2, "0");
    }
    progressHandlerRef.current?.(trigger.progress);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);

    return () => {
      trigger.kill();
      window.removeEventListener("load", refresh);
    };
  }, [reduced]);

  // Video scrub: seek a single 1920x1080 file instead of drawing 150 frames.
  useEffect(() => {
    if (reduced || useFrames) return;
    const videoEl = videoRef.current;
    if (!videoEl) return;

    let disposed = false;
    let raf = 0;
    let duration = 10;
    let target = targetProgressRef.current;
    let current = target;

    const syncDuration = () => {
      if (Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
        duration = videoEl.duration;
      }
    };
    syncDuration();

    let lastRequested = Number.NaN;

    const tick = () => {
      raf = 0;
      if (disposed) return;

      const delta = target - current;
      // Scrollbar/keyboard jumps can move several seconds at once. Easing those
      // would queue dozens of decodes, so snap to the target and seek once.
      if (Math.abs(delta) > 0.12) current = target;
      else if (Math.abs(delta) <= SETTLE_EPSILON) current = target;
      else current += delta * VIDEO_SCRUB_FACTOR;

      const time = Math.min(duration - 0.02, Math.max(0, current * duration));
      if (
        !videoEl.seeking &&
        (!Number.isFinite(lastRequested) || Math.abs(time - lastRequested) > SEEK_STEP)
      ) {
        try {
          videoEl.currentTime = time;
          lastRequested = time;
        } catch {
          /* seeking can throw before metadata is ready; the next tick retries */
        }
      }

      // Keep ticking until the eased value has settled *and* the final seek has
      // been requested and decoded. A long jump can settle the lerp while the
      // last seek is still in flight; stopping then left the video far behind.
      const finalTime = Math.min(duration - 0.02, Math.max(0, target * duration));
      const settled =
        Math.abs(target - current) <= SETTLE_EPSILON &&
        !videoEl.seeking &&
        Math.abs(lastRequested - finalTime) <= SEEK_STEP * 1.5;
      if (!settled) raf = requestAnimationFrame(tick);
    };

    const requestTick = () => {
      if (!disposed && raf === 0) raf = requestAnimationFrame(tick);
    };

    const onProgress = (progress: number) => {
      target = progress;
      requestTick();
    };
    progressHandlerRef.current = onProgress;

    // Re-sync once metadata lands: the duration is known and a fresh seek can
    // paint the opening frame even before the user scrolls.
    const onLoaded = () => {
      syncDuration();
      current = target;
      requestTick();
    };
    videoEl.addEventListener("loadedmetadata", onLoaded);

    const markReady = () => setMediaReady(true);
    videoEl.addEventListener("seeked", markReady);
    videoEl.addEventListener("loadeddata", markReady);

    // Nudge the decoder so the opening frame paints before any scrolling.
    try {
      videoEl.currentTime = 0.001;
    } catch {
      /* ignore */
    }
    requestTick();

    // If the video cannot produce a frame (codec, network, autoplay policy),
    // switch to the still sequence rather than leaving a frozen poster.
    const failTimer = window.setTimeout(() => {
      if (videoEl.readyState < 2) setUseFrames(true);
    }, 9000);

    return () => {
      disposed = true;
      if (raf !== 0) cancelAnimationFrame(raf);
      window.clearTimeout(failTimer);
      if (progressHandlerRef.current === onProgress) progressHandlerRef.current = null;
      videoEl.removeEventListener("seeked", markReady);
      videoEl.removeEventListener("loadeddata", markReady);
      videoEl.removeEventListener("loadedmetadata", onLoaded);
    };
  }, [reduced, useFrames]);

  const stages = mergeHeroStages(home.heroStages);
  const activeStage = stages[stage] ?? stages[0];
  const isIntro = stage === 0;
  const showCtas = isIntro || stage === stages.length - 1;

  const cardKicker = isIntro ? home.eyebrow : activeStage.kicker;
  const cardTitle = isIntro ? home.title : activeStage.title;
  const cardBody = isIntro ? home.subtitle : activeStage.body;

  const secondaryLabel = home.heroSecondaryCtaLabel || "Explore projects";
  const secondaryHref = home.heroSecondaryCtaHref || "/projects";

  if (reduced) {
    const finalStage = stages[stages.length - 1];

    return (
      <section
        aria-label="Construction sequence: from bare site to finished home"
        className="relative flex min-h-screen items-end overflow-hidden bg-chocolate-deep pb-16 pt-28"
      >
        <h1 className="sr-only">
          Griha Roopam — architecture, construction and interiors in Hyderabad
        </h1>
        <picture className="absolute inset-0">
          <source media="(max-width: 767px)" srcSet={FINAL_STILL_MOBILE} />
          <img
            src={FINAL_STILL}
            alt="A completed Griha Roopam residence"
            fetchPriority="high"
            className="h-full w-full object-cover"
            onError={(event) => {
              const image = event.currentTarget;
              if (!image.src.endsWith(poster)) image.src = poster;
            }}
          />
        </picture>

        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#1B0D0C]/75 via-[#2C1614]/30 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-[#1B0D0C]/92 via-[#2C1614]/45 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(20,9,8,0.8)_0%,rgba(44,22,20,0.3)_42%,transparent_70%)]" />

        <div className="container-x relative z-10">
          <div className="pointer-events-auto max-w-xl rounded-2xl border border-gold/35 border-l-2 border-l-gold bg-[#1B0D0C]/90 px-6 py-6 shadow-[0_18px_48px_rgba(18,8,7,0.5)] md:px-8 md:py-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-chocolate/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-bright">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              {finalStage.kicker}
            </p>
            <h2 className="mt-4 font-display text-4xl font-medium leading-[1.02] text-[#FFFDF9] [text-shadow:0_1px_2px_rgba(18,8,7,0.6)] md:text-6xl">
              {finalStage.title}
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ivory md:text-base">
              {finalStage.body}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href={home.ctaHref || "/contact"} className="btn-solid-light">
                {home.ctaLabel || "Start your project"}
              </Link>
              <Link href={secondaryHref} className="btn-ghost-light">
                {secondaryLabel}
              </Link>
            </div>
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
        <picture className="absolute inset-0">
          {poster === HERO_POSTER ? (
            <source media="(max-width: 767px)" srcSet={HERO_POSTER_MOBILE} />
          ) : null}
          <img
            src={poster}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            loading="eager"
            draggable={false}
            className={`h-full w-full object-cover transition-opacity duration-700 ${
              mediaReady ? "opacity-0" : "animate-hero-breathe opacity-100"
            }`}
          />
        </picture>

        {!useFrames ? (
          <video
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
            disablePictureInPicture
            onError={() => setUseFrames(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              mediaReady ? "opacity-100" : "opacity-0"
            }`}
          />
        ) : (
          <FrameSequence sectionRef={sectionRef} onFirstFrame={() => setMediaReady(true)} />
        )}

        {/* legibility gradients — keep the photograph clear, darken only where text sits */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#1B0D0C]/70 via-[#2C1614]/25 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-[#1B0D0C]/92 via-[#2C1614]/45 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(20,9,8,0.78)_0%,rgba(44,22,20,0.28)_42%,transparent_70%)]" />

        {/* copy overlay */}
        <div className="pointer-events-none absolute inset-0 z-20">
          <div className="container-x flex h-full flex-col justify-end pb-24 pt-28 md:pb-28">
            <AnimatePresence mode="wait">
              <motion.div
                key={isIntro ? "intro" : activeStage.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-auto max-w-xl rounded-2xl border border-gold/35 border-l-2 border-l-gold bg-[#1B0D0C]/90 px-6 py-6 shadow-[0_18px_48px_rgba(18,8,7,0.5)] md:px-8 md:py-7"
              >
                <p className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-chocolate/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-bright">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  {cardKicker}
                </p>
                <h2 className="mt-4 font-display text-4xl font-medium leading-[1.02] text-[#FFFDF9] [text-shadow:0_1px_2px_rgba(18,8,7,0.6)] md:text-6xl">
                  {cardTitle}
                </h2>
                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ivory md:text-base">
                  {cardBody}
                </p>

                {showCtas ? (
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link href={home.ctaHref || "/contact"} className="btn-solid-light">
                      {home.ctaLabel || "Start your project"}
                    </Link>
                    <Link href={secondaryHref} className="btn-ghost-light">
                      {secondaryLabel}
                    </Link>
                  </div>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* progress rail */}
        <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#1B0D0C]/92 via-[#1B0D0C]/65 to-transparent pt-5">
          <div className="container-x flex items-end justify-between gap-6 pb-5">
            <div className="hidden items-center gap-3 md:flex lg:gap-4">
              {stages.map((item, index) => (
                <span
                  key={item.id}
                  className={`text-[10px] uppercase tracking-[0.18em] transition-all duration-500 ${
                    stage === index
                      ? "rounded-full border border-gold/55 bg-gold/20 px-2.5 py-1 font-semibold text-gold-bright"
                      : "px-1 py-1 text-ivory/80"
                  }`}
                >
                  <span className="mr-2 tabular-nums">{item.number}</span>
                  {item.label}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em]">
              <span className="font-medium text-ivory/90">{home.scrollHint || "Scroll to build"}</span>
              <span className="font-semibold tabular-nums text-gold-bright">
                <span ref={pctRef} />%
              </span>
            </div>
          </div>
          <div className="h-[3px] w-full bg-ivory/20">
            <div
              ref={barRef}
              className="h-[3px] origin-left bg-gold shadow-[0_0_12px_rgba(205,146,74,0.8)] will-change-transform"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>

        <div ref={fadeRef} className="pointer-events-none absolute inset-0 z-10 bg-ivory opacity-0" />
      </div>
    </section>
  );
}
