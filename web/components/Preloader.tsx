"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LogoMark } from "@/components/brand/Logo";

const SESSION_KEY = "gr-preloaded";
const MIN_MS = 1500;
const MAX_MS = 4200;

/**
 * Inline, pre-paint script: returning visitors (same session) and reduced-motion
 * users never see the curtain, with no flash. First visits lock scrolling.
 */
export const preloaderBootScript = `(function(){try{var d=document.documentElement;var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(r||sessionStorage.getItem('${SESSION_KEY}')){d.classList.add('gr-loaded')}else{d.classList.add('gr-loading')}}catch(e){document.documentElement.classList.add('gr-loaded')}})();`;

/**
 * Full-screen chocolate curtain. Draws the roof-and-key mark in gold while a
 * counter runs 00 → 100 against real readiness (fonts + the hero's first
 * frame), then splits open horizontally with a clip-path reveal.
 */
export default function Preloader({ tagline = "Design · Build · Belong" }: { tagline?: string }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const countRef = useRef<HTMLSpanElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const html = document.documentElement;
    if (!root || html.classList.contains("gr-loaded")) return;

    const strokes = root.querySelectorAll<SVGPathElement>(".gr-draw");
    const fills = root.querySelector<SVGGElement>("[data-logo-fill]");
    const top = root.querySelector<HTMLElement>("[data-half='top']");
    const bottom = root.querySelector<HTMLElement>("[data-half='bottom']");

    gsap.set(strokes, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(fills, { opacity: 0 });

    const progress = { value: 0 };
    const state = { ready: false, minDone: false, finished: false };
    const started = performance.now();

    const draw = gsap.timeline();
    draw
      .to(strokes, { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut", stagger: 0.18 })
      .to(fills, { opacity: 1, duration: 0.4, ease: "power1.out" }, "-=0.25");

    const render = () => {
      const value = Math.round(progress.value);
      if (countRef.current) countRef.current.textContent = String(value).padStart(2, "0");
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress.value / 100})`;
    };

    // Creep toward 86% until real readiness arrives.
    const creep = gsap.to(progress, { value: 86, duration: 2.6, ease: "power2.out", onUpdate: render });

    const finish = () => {
      if (state.finished) return;
      state.finished = true;
      creep.kill();
      gsap
        .timeline({
          onComplete: () => {
            html.classList.remove("gr-loading");
            html.classList.add("gr-loaded");
            try {
              sessionStorage.setItem(SESSION_KEY, "1");
            } catch {
              /* private mode */
            }
            window.dispatchEvent(new Event("preloader:done"));
            ScrollTrigger.refresh();
          },
        })
        .to(progress, { value: 100, duration: 0.55, ease: "power2.out", onUpdate: render })
        .to(root.querySelector("[data-content]"), { opacity: 0, y: -12, duration: 0.35 }, "+=0.1")
        .to(top, { clipPath: "inset(0% 0% 100% 0%)", duration: 1, ease: "expo.inOut" }, "-=0.05")
        .to(bottom, { clipPath: "inset(100% 0% 0% 0%)", duration: 1, ease: "expo.inOut" }, "<");
    };

    const maybeFinish = () => {
      if (state.ready && state.minDone) finish();
    };

    const markReady = () => {
      state.ready = true;
      maybeFinish();
    };

    const minTimer = window.setTimeout(() => {
      state.minDone = true;
      maybeFinish();
    }, MIN_MS);
    const maxTimer = window.setTimeout(() => {
      state.ready = true;
      state.minDone = true;
      finish();
    }, MAX_MS);

    // Pages without the construction hero are "ready" once fonts are in.
    const hasHero = Boolean(document.querySelector("[data-hero]"));
    const heroWin = window as Window & { __heroReady?: boolean };
    let fontsReady = false;
    let heroReady = !hasHero || Boolean(heroWin.__heroReady);
    const check = () => {
      if (fontsReady && heroReady) markReady();
    };
    const onHero = () => {
      heroReady = true;
      check();
    };
    window.addEventListener("hero:ready", onHero);
    document.fonts?.ready.then(() => {
      fontsReady = true;
      check();
    });
    if (!document.fonts) fontsReady = true;
    check();

    void started;

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
      window.removeEventListener("hero:ready", onHero);
      draw.kill();
      creep.kill();
    };
  }, []);

  const half = "absolute inset-x-0 bg-chocolate";

  return (
    <div
      ref={rootRef}
      className="gr-preloader fixed inset-0 z-[200]"
      aria-hidden="true"
      role="presentation"
    >
      <div data-half="top" className={`${half} top-0 h-1/2`} style={{ clipPath: "inset(0% 0% 0% 0%)" }} />
      <div
        data-half="bottom"
        className={`${half} bottom-0 h-1/2`}
        style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      />
      <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-60" />
      <div data-content className="absolute inset-0 flex flex-col items-center justify-center text-gold">
        <LogoMark className="h-auto w-[min(58vw,300px)]" drawClass="gr-draw" />
        <p className="mt-5 pl-[0.5em] text-[11px] font-semibold uppercase tracking-[0.5em] text-gold md:text-xs">
          Griha Roopam
        </p>
        <div className="mt-12 flex w-[min(70vw,320px)] items-center gap-4">
          <div className="h-px flex-1 bg-gold/20">
            <div ref={barRef} className="h-px origin-left bg-gold" style={{ transform: "scaleX(0)" }} />
          </div>
          <span className="font-display text-2xl tabular-nums text-ivory">
            <span ref={countRef}>00</span>
            <span className="text-gold">%</span>
          </span>
        </div>
        <p className="spec-label mt-6 text-taupe">{tagline}</p>
      </div>
    </div>
  );
}
