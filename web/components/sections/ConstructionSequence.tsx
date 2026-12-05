"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  HERO_AUDIO,
  HERO_FINAL,
  HERO_POSTER,
  HERO_POSTER_MOBILE,
  HERO_VIDEO,
  HERO_VIDEO_MOBILE,
  mergeHeroStages,
  stageIndexForProgress,
  type HeroStage,
} from "@/lib/heroFrames";
import { scrollToTarget } from "@/lib/scroll";
import { HERO_SEQ, heroFrameSrc } from "@/lib/heroSequence";
import { isIOSDevice, isSafariBrowser, useMediaQuery, REDUCED_QUERY } from "@/lib/useMedia";
import type { HomeContent } from "@/lib/types";

const VIDEO_SCRUB = 0.16;
const STILL_SCRUB = 0.09;
const EPS = 0.0002;
const SEEK_STEP = 1 / 48;
const INTRO_END = 0.045;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const EASE = [0.22, 1, 0.36, 1] as const;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function announceReady() {
  const w = window as Window & { __heroReady?: boolean };
  if (w.__heroReady) return;
  w.__heroReady = true;
  window.dispatchEvent(new Event("hero:ready"));
}

/* ------------------------------------------------------------------------ */
/* Every-frame canvas scrub (all browsers).                                  */
/* Each frame of the film is an HD image; scroll position maps to an exact   */
/* fractional frame and neighbouring frames are blended, so the film plays   */
/* continuously however slowly or quickly you scroll.                        */
/* ------------------------------------------------------------------------ */

const FRAME_SCRUB = 0.2; // light inertia so wheel steps glide instead of jump

function FrameSequence({
  progressRef,
  subscribe,
  mobile,
}: {
  progressRef: RefObject<number>;
  subscribe: (fn: () => void) => () => void;
  mobile: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx) return;
    const count = HERO_SEQ.count;
    const frames: (HTMLImageElement | null)[] = Array(count).fill(null);
    let shown = progressRef.current ?? 0;
    let raf = 0;
    let disposed = false;
    let announced = false;
    let drawnKey = "";

    const nearestLoaded = (i: number) => {
      if (frames[i]) return i;
      for (let d = 1; d < count; d += 1) {
        if (i - d >= 0 && frames[i - d]) return i - d;
        if (i + d < count && frames[i + d]) return i + d;
      }
      return -1;
    };

    const drawCover = (img: HTMLImageElement, alpha: number, w: number, h: number) => {
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    };

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.min(Math.round(canvas.clientWidth * dpr), 2560);
      const h = Math.round((w / Math.max(1, canvas.clientWidth)) * canvas.clientHeight);
      if (!w || !h) return;
      let resized = false;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        resized = true;
      }
      const f = clamp01(shown) * (count - 1);
      const lo = Math.floor(f);
      const hi = Math.min(count - 1, lo + 1);
      const mix = f - lo;
      const a = nearestLoaded(lo);
      if (a < 0) return;
      const b = frames[hi] && hi !== a ? hi : -1;
      const key = `${a}|${b}|${b >= 0 ? mix.toFixed(3) : ""}`;
      if (key === drawnKey && !resized) return;
      drawnKey = key;
      drawCover(frames[a]!, 1, w, h);
      if (b >= 0 && mix > 0.002) drawCover(frames[b]!, mix, w, h);
      ctx.globalAlpha = 1;
      if (!announced) {
        announced = true;
        announceReady();
      }
    };

    const tick = () => {
      raf = 0;
      if (disposed) return;
      const target = progressRef.current ?? 0;
      const d = target - shown;
      shown = Math.abs(d) < EPS || Math.abs(d) > 0.25 ? target : shown + d * FRAME_SCRUB;
      draw();
      if (Math.abs(target - shown) > EPS) raf = requestAnimationFrame(tick);
    };
    const request = () => {
      if (!raf && !disposed) raf = requestAnimationFrame(tick);
    };

    // Load coarse-to-fine (every 16th frame, then 8th, 4th, 2nd, all) so the
    // whole film is scrubbable almost at once and sharpens into every frame.
    const order: number[] = [];
    const seen = new Set<number>();
    const startAt = Math.round(clamp01(progressRef.current ?? 0) * (count - 1));
    for (const stride of [16, 8, 4, 2, 1]) {
      for (let i = 0; i < count; i += stride) {
        const k = (i + startAt - (startAt % stride) + count) % count;
        if (!seen.has(k)) {
          seen.add(k);
          order.push(k);
        }
      }
    }
    let cursor = 0;
    const CONCURRENCY = 6;
    const loadNext = () => {
      if (disposed || cursor >= order.length) return;
      const i = order[cursor++];
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        frames[i] = img;
        drawnKey = "";
        request();
        loadNext();
      };
      img.onerror = loadNext;
      img.src = heroFrameSrc(i, mobile);
    };
    for (let k = 0; k < CONCURRENCY; k += 1) loadNext();

    const unsubscribe = subscribe(request);
    const onResize = () => {
      drawnKey = "";
      request();
    };
    window.addEventListener("resize", onResize);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      unsubscribe();
      window.removeEventListener("resize", onResize);
    };
  }, [progressRef, subscribe, mobile]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full bg-chocolate-deep" />;
}

/* ------------------------------------------------------------------------ */
/* Leader-line callouts (desktop): drawn from the footage out to labels.     */
/* ------------------------------------------------------------------------ */

interface FrameRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

function Callouts({ stage, rect }: { stage: HeroStage; rect: FrameRect | null }) {
  if (!rect) return null;
  return (
    <AnimatePresence mode="wait">
      <motion.svg
        key={stage.id}
        className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
        initial="hidden"
        animate="show"
        exit="hidden"
        aria-hidden="true"
      >
        {stage.callouts.map((c, index) => {
          // Full-bleed footage: keep pins in the right two-thirds, clear of the copy.
          const ax = rect.left + rect.width * (0.44 + (c.x / 100) * 0.3);
          const ay = rect.top + rect.height * (0.26 + (c.y / 100) * 0.5);
          const toLeft = ax > rect.left + rect.width * 0.7;
          const elbowX = ax + (toLeft ? -40 : 40);
          const elbowY = ay - 40;
          const labelX = toLeft ? elbowX - 70 - 200 : elbowX + 70;
          const d = `M ${ax} ${ay} L ${elbowX} ${elbowY} L ${toLeft ? labelX + 200 : labelX - 10} ${elbowY}`;
          const labelY = elbowY;
          const delay = 0.12 + index * 0.14;
          return (
            <g key={c.label}>
              <motion.circle
                cx={ax}
                cy={ay}
                r={4}
                fill="#CD924A"
                variants={{ hidden: { scale: 0, opacity: 0 }, show: { scale: 1, opacity: 1 } }}
                transition={{ duration: 0.35, delay }}
                style={{ transformOrigin: `${ax}px ${ay}px` }}
              />
              <motion.circle
                cx={ax}
                cy={ay}
                r={11}
                fill="none"
                stroke="#CD924A"
                strokeOpacity={0.6}
                variants={{ hidden: { scale: 0.4, opacity: 0 }, show: { scale: 1, opacity: 1 } }}
                transition={{ duration: 0.5, delay }}
                style={{ transformOrigin: `${ax}px ${ay}px` }}
              />
              <motion.path
                d={d}
                fill="none"
                stroke="#CD924A"
                strokeWidth={1}
                variants={{ hidden: { pathLength: 0, opacity: 0 }, show: { pathLength: 1, opacity: 1 } }}
                transition={{ duration: 0.7, delay: delay + 0.1, ease: EASE }}
              />
              <motion.foreignObject
                x={labelX}
                y={labelY - 44}
                width={200}
                height={52}
                variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
                transition={{ duration: 0.5, delay: delay + 0.45, ease: EASE }}
              >
                <div className={`flex flex-col ${toLeft ? "items-end text-right" : ""} [text-shadow:0_1px_12px_rgba(20,9,8,0.9)]`}>
                  <span className="spec-label text-gold">{c.label}</span>
                  <span className="mt-1 font-display text-lg leading-none text-ivory">{c.value}</span>
                </div>
              </motion.foreignObject>
            </g>
          );
        })}
      </motion.svg>
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------------ */
/* Audio toggle                                                              */
/* ------------------------------------------------------------------------ */

function AudioToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={on}
        aria-label={on ? "Mute construction sound" : "Play construction sound"}
        data-cursor={on ? "Mute" : "Sound"}
        className="tap-44 pointer-events-auto inline-flex items-center gap-3 rounded-full border border-gold/35 bg-chocolate/50 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory backdrop-blur-md transition-colors hover:border-gold"
      >
        <span className="flex h-3.5 items-end gap-[3px]" aria-hidden="true">
          {[0.5, 1, 0.7, 0.9].map((h, i) => (
            <span
              key={i}
              className="w-[2px] origin-bottom bg-gold transition-transform duration-300"
              style={{
                height: "100%",
                transform: `scaleY(${on ? h : 0.25})`,
                animation: on ? `eq-bounce 0.9s ${i * 0.12}s ease-in-out infinite alternate` : "none",
              }}
            />
          ))}
        </span>
        {on ? "Sound on" : "Sound off"}
      </button>
    </>
  );
}

/* ------------------------------------------------------------------------ */
/* Hero                                                                      */
/* ------------------------------------------------------------------------ */

export default function ConstructionSequence({
  home,
  video,
}: {
  home: HomeContent;
  /** Optional CMS override (absolute URL to a portrait master encode). */
  video?: string;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);
  const mobileBarsRef = useRef<HTMLDivElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);
  const progressRef = useRef(0);
  const listenersRef = useRef(new Set<() => void>());

  const reduced = useMediaQuery(REDUCED_QUERY);
  const desktop = useMediaQuery("(min-width: 1024px)", true);
  // Landscape screens get the 16:9 desktop encode; portrait screens the native 9:16 file.
  const landscape = useMediaQuery("(min-aspect-ratio: 1/1)", true);
  const [mode, setMode] = useState<"pending" | "video" | "stills">("pending");
  const [stage, setStage] = useState(0);
  const [intro, setIntro] = useState(true);
  const [ready, setReady] = useState(false);
  const [rect, setRect] = useState<FrameRect | null>(null);
  const [audioOn, setAudioOn] = useState(false);

  const stages = mergeHeroStages(home.heroStages);
  const active = stages[stage] ?? stages[0];

  const subscribe = useCallback((fn: () => void) => {
    listenersRef.current.add(fn);
    return () => {
      listenersRef.current.delete(fn);
    };
  }, []);

  // Render path: Safari/iOS scrub stills; everyone else seeks video.
  useEffect(() => {
    setMode(HERO_SEQ.count > 0 ? "stills" : isIOSDevice() || isSafariBrowser() ? "stills" : "video");
  }, []);

  useEffect(() => {
    if (reduced) announceReady();
  }, [reduced]);

  // Scroll progress → HUD + whichever renderer is active.
  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    if (!section) return;
    gsap.registerPlugin(ScrollTrigger);

    const update = (p: number) => {
      progressRef.current = p;
      if (railFillRef.current) railFillRef.current.style.transform = `scaleY(${p})`;
      if (pctRef.current) pctRef.current.textContent = String(Math.round(p * 100)).padStart(2, "0");
      const bars = mobileBarsRef.current?.children;
      if (bars) {
        for (let i = 0; i < bars.length; i += 1) {
          const s = HERO_STAGE_BOUNDS[i];
          const local = clamp01((p - s.start) / (s.end - s.start));
          (bars[i].firstElementChild as HTMLElement | null)?.style.setProperty("transform", `scaleX(${local})`);
        }
      }
      const next = stageIndexForProgress(p);
      setStage((cur) => (cur === next ? cur : next));
      const isIntro = p < INTRO_END;
      setIntro((cur) => (cur === isIntro ? cur : isIntro));
      listenersRef.current.forEach((fn) => fn());
    };

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      invalidateOnRefresh: true,
      onUpdate: (self) => update(self.progress),
      onLeave: () => fadeAudio(0),
      onEnterBack: () => {
        if (audioRef.current && !audioRef.current.paused) fadeAudio(0.55);
      },
    });
    update(trigger.progress);

    return () => trigger.kill();
  }, [reduced]);

  // Video scrub: RAF lerp toward the scroll target, seek the main + blur plate.
  useEffect(() => {
    if (reduced || mode !== "video") return;
    const main = videoRef.current;
    if (!main) return;

    const src = video || (landscape ? HERO_VIDEO : HERO_VIDEO_MOBILE);
    if (main.getAttribute("src") !== src) {
      main.src = src;
      main.load();
    }

    let duration = 10;
    let current = progressRef.current;
    let lastSeek = Number.NaN;
    let raf = 0;
    let disposed = false;

    const syncDuration = () => {
      if (Number.isFinite(main.duration) && main.duration > 0) duration = main.duration;
    };

    const tick = () => {
      raf = 0;
      if (disposed) return;
      const target = progressRef.current;
      const delta = target - current;
      if (Math.abs(delta) > 0.15 || Math.abs(delta) <= EPS) current = target;
      else current += delta * VIDEO_SCRUB;
      const time = Math.min(duration - 0.04, Math.max(0, current * duration));
      if (!main.seeking && (!Number.isFinite(lastSeek) || Math.abs(time - lastSeek) > SEEK_STEP)) {
        try {
          main.currentTime = time;
          lastSeek = time;
        } catch {
          /* metadata not ready yet */
        }
      }
      const finalTime = Math.min(duration - 0.04, Math.max(0, target * duration));
      const settled = Math.abs(target - current) <= EPS && !main.seeking && Math.abs(lastSeek - finalTime) <= SEEK_STEP * 1.5;
      if (!settled) raf = requestAnimationFrame(tick);
    };
    const request = () => {
      if (!raf && !disposed) raf = requestAnimationFrame(tick);
    };

    const onReady = () => {
      setReady(true);
      announceReady();
    };
    const onMeta = () => {
      syncDuration();
      request();
    };

    main.addEventListener("loadedmetadata", onMeta);
    main.addEventListener("loadeddata", onReady);
    const unsubscribe = subscribe(request);
    syncDuration();
    try {
      main.currentTime = 0.001;
    } catch {
      /* ignore */
    }
    request();

    const failTimer = window.setTimeout(() => {
      if (main.readyState < 2) setMode("stills");
    }, 8000);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(failTimer);
      unsubscribe();
      main.removeEventListener("loadedmetadata", onMeta);
      main.removeEventListener("loadeddata", onReady);
    };
  }, [reduced, mode, landscape, video, subscribe]);

  useEffect(() => {
    if (mode === "stills") setReady(true);
  }, [mode]);

  // Measure the monolith so leader lines start on the footage itself.
  useIsoLayoutEffect(() => {
    const frame = frameRef.current;
    const sticky = stickyRef.current;
    if (!frame || !sticky || !desktop) {
      setRect(null);
      return;
    }
    const measure = () => {
      const f = frame.getBoundingClientRect();
      const s = sticky.getBoundingClientRect();
      setRect({ left: f.left - s.left, top: f.top - s.top, width: f.width, height: f.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(frame);
    ro.observe(sticky);
    return () => ro.disconnect();
  }, [desktop, reduced]);

  const fadeAudio = (volume: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    gsap.to(audio, {
      volume,
      duration: 0.8,
      onComplete: () => {
        if (volume === 0) audio.pause();
      },
    });
  };

  const toggleAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audioOn) {
      fadeAudio(0);
      setAudioOn(false);
    } else {
      audio.volume = 0;
      audio.play().then(
        () => {
          fadeAudio(0.55);
          setAudioOn(true);
        },
        () => setAudioOn(false),
      );
    }
  };

  const jumpTo = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const s = stages[index];
    const distance = section.offsetHeight - window.innerHeight;
    const y = section.offsetTop + distance * (s.start + 0.02);
    scrollToTarget(y);
  };

  const ctaHref = home.ctaHref || "/contact";
  const ctaLabel = home.ctaLabel || "Book a private viewing";
  const secondaryHref = home.heroSecondaryCtaHref || "/projects";
  const secondaryLabel = home.heroSecondaryCtaLabel || "Explore projects";

  /* ---------------- Reduced motion: the finished frame, normal flow ------------- */
  if (reduced) {
    const last = stages[stages.length - 1];
    return (
      <section
        data-hero=""
        data-nav-theme="dark"
        aria-label="Construction sequence: from bare site to finished home"
        className="relative overflow-hidden bg-chocolate text-ivory"
      >
        <h1 className="sr-only">Griha Roopam — design and build, from bare site to finished home</h1>
        <div className="container-x grid min-h-screen-d items-center gap-10 pb-16 pt-28 lg:grid-cols-[1fr_auto]">
          <div className="max-w-xl">
            <p className="spec-label text-gold">{home.eyebrow}</p>
            <h2 className="text-display-lg mt-5 font-display">{home.title}</h2>
            <p className="mt-6 max-w-md text-ivory/75">{last.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={ctaHref} className="tap-44 btn-solid-light">{ctaLabel}</Link>
              <Link href={secondaryHref} className="tap-44 btn-ghost-light">{secondaryLabel}</Link>
            </div>
          </div>
          <img
            src={HERO_SEQ.count ? heroFrameSrc(HERO_SEQ.count - 1, false) : HERO_FINAL}
            alt="The finished Griha Roopam residence"
            className="mx-auto h-[70vh] w-auto rounded-sm border border-gold/30 object-cover"
          />
        </div>
      </section>
    );
  }

  /* ---------------- Scroll-scrubbed hero ------------------------------- */
  return (
    <section
      ref={sectionRef}
      data-hero=""
      data-nav-theme="dark"
      aria-label="Construction sequence: from bare site to finished home"
      className="relative h-[560vh] bg-chocolate-deep lg:h-[640vh]"
    >
      <h1 className="sr-only">Griha Roopam — design and build, from bare site to finished home</h1>

      <div ref={stickyRef} className="h-screen-d sticky top-0 overflow-hidden bg-chocolate-deep text-ivory">
        {/* ---- Footage: full-screen, edge to edge, on every device ---- */}
        <div className="absolute inset-0">
          <div ref={frameRef} className="hero-zoom relative h-full w-full overflow-hidden">
            <picture>
              <source media="(min-aspect-ratio: 1/1)" srcSet={HERO_SEQ.count ? HERO_SEQ.posterDesktop : HERO_POSTER} />
              <img
                src={HERO_SEQ.count ? HERO_SEQ.posterMobile : HERO_POSTER_MOBILE}
                alt=""
                aria-hidden="true"
                fetchPriority="high"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
              />
            </picture>
            {mode === "video" ? (
              <video
                ref={videoRef}
                muted
                playsInline
                preload="auto"
                aria-hidden="true"
                tabIndex={-1}
                disablePictureInPicture
                onError={() => setMode("stills")}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
              />
            ) : null}
            {mode === "stills" ? (
              <FrameSequence progressRef={progressRef} subscribe={subscribe} mobile={!desktop} />
            ) : null}

            {/* desktop legibility: dark left column for copy, vignette, blueprint veil */}
            <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(27,13,12,0.92)_0%,rgba(27,13,12,0.72)_28%,rgba(27,13,12,0.15)_55%,rgba(27,13,12,0.35)_100%)] lg:block" />
            <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-40 bg-gradient-to-b from-[#1B0D0C]/80 to-transparent lg:block" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-48 bg-gradient-to-t from-[#1B0D0C]/90 to-transparent lg:block" />
            <div className="blueprint-grid pointer-events-none absolute inset-0 hidden opacity-30 mix-blend-screen lg:block" />

            {/* fine film grain: keeps the upscaled footage reading as cinematic texture */}
            <div className="hero-grain pointer-events-none absolute -inset-[6%]" />

            {/* phone legibility gradients */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#1B0D0C]/80 to-transparent lg:hidden" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#1B0D0C] via-[#1B0D0C]/70 to-transparent lg:hidden" />

            {/* phone callout pins */}
            <div className="absolute inset-0 lg:hidden" aria-hidden="true">
              <AnimatePresence mode="wait">
                {!intro ? (
                  <motion.div key={active.id} className="absolute inset-0" initial="hidden" animate="show" exit="hidden">
                    {active.callouts.slice(0, 2).map((c, i) => (
                      <motion.div
                        key={c.label}
                        className={`absolute flex items-center gap-2 ${c.x > 50 ? "flex-row-reverse text-right" : ""}`}
                        // Right-hand pins hang their label to the left so it never runs off-screen.
                        style={
                          c.x > 50
                            ? { right: `${Math.max(100 - c.x, 6)}%`, top: `${Math.min(c.y, 52) * 0.9 + 6}%` }
                            : { left: `${Math.max(c.x, 4)}%`, top: `${Math.min(c.y, 52) * 0.9 + 6}%` }
                        }
                        variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 } }}
                        transition={{ delay: 0.15 + i * 0.12, duration: 0.45 }}
                      >
                        <span className="relative grid h-4 w-4 place-items-center">
                          <span className="animate-hotspot absolute h-4 w-4 rounded-full border border-gold" />
                          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                        </span>
                        <span className="h-px w-6 bg-gold" />
                        <span className="rounded-sm bg-chocolate/75 px-2 py-1 backdrop-blur-sm">
                          <span className="spec-label block text-gold">{c.label}</span>
                          <span className="block text-[12px] font-medium text-ivory">{c.value}</span>
                        </span>
                      </motion.div>
                    ))}
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* ---- Desktop leader-line callouts ---- */}
        <div className="hidden lg:block">{!intro ? <Callouts stage={active} rect={rect} /> : null}</div>

        {/* ---- Copy ---- */}
        <div className="pointer-events-none absolute inset-0 z-30">
          {/* desktop: left column */}
          <div
            className="absolute bottom-0 left-0 top-0 hidden flex-col justify-center pl-[max(4rem,calc((100vw-90rem)/2+4rem))] lg:flex"
            style={{ width: "min(46vw, 40rem)" }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={intro ? "intro" : active.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                className="pointer-events-auto max-w-[30rem] pr-6"
              >
                <MaskLine delay={0}>
                  <span className="spec-label text-gold">{intro ? home.eyebrow : active.kicker}</span>
                </MaskLine>
                <h2 className="mt-5 font-display text-[clamp(2.2rem,1rem+2.6vw,4.4rem)] font-light leading-[0.98] tracking-[-0.03em]">
                  {(intro ? home.title : active.title).split(" ").map((word, i) => (
                    <MaskLine key={`${word}-${i}`} delay={0.05 + i * 0.035}>
                      <span>{word}&nbsp;</span>
                    </MaskLine>
                  ))}
                </h2>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.6, ease: EASE }}
                  className="mt-6 max-w-sm text-[15px] leading-relaxed text-ivory/75"
                >
                  {intro ? home.subtitle : active.body}
                </motion.p>
                {intro ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.6, ease: EASE }}
                    className="mt-9 flex flex-wrap gap-3"
                  >
                    <Link href={ctaHref} className="btn-solid-light tap-44" data-cursor="Begin">
                      {ctaLabel}
                    </Link>
                    <Link href={secondaryHref} className="btn-ghost-light tap-44">
                      {secondaryLabel}
                    </Link>
                  </motion.div>
                ) : (
                  <motion.dl
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5, duration: 0.6 }}
                    className="mt-9 grid max-w-sm grid-cols-2 gap-px overflow-hidden border border-gold/20 bg-gold/20"
                  >
                    {active.meta.map((m) => (
                      <div key={m.label} className="bg-chocolate-deep/85 px-4 py-3">
                        <dt className="spec-label text-taupe">{m.label}</dt>
                        <dd className="mt-1 text-sm text-ivory">{m.value}</dd>
                      </div>
                    ))}
                  </motion.dl>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* phones / tablets: bottom card */}
          <div className="absolute inset-x-0 bottom-0 px-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] md:px-10 lg:hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={intro ? "intro" : active.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
                transition={{ duration: 0.5, ease: EASE }}
                className="pointer-events-auto max-w-lg"
              >
                <p className="spec-label text-gold">{intro ? home.eyebrow : active.kicker}</p>
                <h2 className="mt-3 font-display text-[clamp(2rem,8.5vw,3.25rem)] font-light leading-[1.02] tracking-[-0.02em]">
                  {intro ? home.title : active.title}
                </h2>
                <p className="mt-3 text-[14px] leading-relaxed text-ivory/80">{intro ? home.subtitle : active.body}</p>
                {intro ? (
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link href={ctaHref} className="btn-solid-light tap-44">{ctaLabel}</Link>
                    <Link href={secondaryHref} className="btn-ghost-light tap-44">{secondaryLabel}</Link>
                  </div>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* ---- Phone/tablet: segmented stage bar under the header ---- */}
        <div className="absolute inset-x-0 top-[76px] z-40 px-5 md:top-[84px] md:px-10 lg:hidden">
          <div ref={mobileBarsRef} className="flex gap-1.5">
            {stages.map((s) => (
              <span key={s.id} className="h-[2px] flex-1 overflow-hidden bg-ivory/20">
                <span className="block h-full origin-left bg-gold" style={{ transform: "scaleX(0)" }} />
              </span>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.22em]">
            <span className="text-gold">{active.number} · {active.label}</span>
            <span className="tabular-nums text-ivory/70">
              <span ref={pctRef}>00</span>%
            </span>
          </div>
        </div>

        {/* ---- Desktop: vertical progress rail ---- */}
        <nav
          aria-label="Construction stages"
          className="absolute bottom-24 right-[max(2.5rem,calc((100vw-90rem)/2+2.5rem))] top-28 z-40 hidden w-28 lg:block"
        >
          <div className="absolute bottom-0 right-0 top-0 w-px bg-ivory/15">
            <div ref={railFillRef} className="h-full w-px origin-top bg-gold shadow-[0_0_10px_rgba(205,146,74,0.8)]" style={{ transform: "scaleY(0)" }} />
          </div>
          <ol className="absolute inset-0">
            {stages.map((s, i) => (
              <li key={s.id} className="absolute right-0 flex -translate-y-1/2 items-center" style={{ top: `${s.start * 100}%` }}>
                <button
                  type="button"
                  onClick={() => jumpTo(i)}
                  className="tap-44 pointer-events-auto flex items-center justify-end gap-3 pr-0 text-right"
                  aria-current={stage === i ? "step" : undefined}
                >
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors duration-500 ${stage === i ? "text-gold" : "text-ivory/45 hover:text-ivory"}`}
                  >
                    <span className="mr-2 tabular-nums">{s.number}</span>
                    {s.label}
                  </span>
                  <span
                    className={`-mr-[3px] block h-[7px] w-[7px] rotate-45 border transition-all duration-500 ${stage >= i ? "border-gold bg-gold" : "border-ivory/40 bg-chocolate-deep"}`}
                  />
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {/* ---- Bottom HUD ---- */}
        <div className="absolute inset-x-0 bottom-0 z-40 hidden items-center justify-between px-[max(4rem,calc((100vw-90rem)/2+4rem))] pb-7 lg:flex">
          <AudioToggle on={audioOn} onToggle={toggleAudio} />
          <div className="flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory/70">
            <span className="relative block h-9 w-[1px] overflow-hidden bg-ivory/20">
              <span className="absolute inset-x-0 top-0 h-3 animate-[scroll-cue_1.8s_ease-in-out_infinite] bg-gold" />
            </span>
            {home.scrollHint || "Scroll to build"}
          </div>
        </div>
        <audio ref={audioRef} src={HERO_SEQ.audio ?? HERO_AUDIO} preload="none" loop />
        <div className="absolute right-5 top-[118px] z-40 md:right-10 md:top-[128px] lg:hidden">
          <AudioToggle on={audioOn} onToggle={toggleAudio} />
        </div>
      </div>
    </section>
  );
}

/** Stage bounds without React state, for the per-frame mobile bars. */
const HERO_STAGE_BOUNDS = mergeHeroStages().map((s) => ({ start: s.start, end: s.end }));

/** Masked upward reveal for a single line/word. */
function MaskLine({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <span className="mask-line">
      <motion.span
        initial={{ y: "105%" }}
        animate={{ y: "0%" }}
        exit={{ y: "-105%" }}
        transition={{ duration: 0.75, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}
