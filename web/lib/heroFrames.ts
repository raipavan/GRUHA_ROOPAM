/**
 * Single source of truth for the scroll-scrubbed construction hero.
 *
 * High-resolution stills live in /public/hero/stills/s01.webp … s11.webp;
 * legacy frame sequences live in /public/hero/frames/{desktop,mobile}/f0001.webp … f0150.webp.
 * Keep this manifest free of browser APIs so it can be imported anywhere.
 */

export const FRAME_COUNT = 150;

export const DESKTOP_FRAMES_BASE = "/hero/frames/desktop";
export const MOBILE_FRAMES_BASE = "/hero/frames/mobile";

export const HERO_POSTER = "/hero/hero-poster.jpg";
export const HERO_VIDEO = "/hero/hero-build.mp4";

export interface HeroShot {
  readonly src: string;
  readonly start: number;
  readonly end: number;
  readonly z0: number;
  readonly z1: number;
  readonly dx: number;
  readonly dy: number;
}

export const HERO_SHOTS = [
  { src: "/hero/stills/s01.webp", start: 0.0, end: 0.33, z0: 1.02, z1: 1.12, dx: 0, dy: -0.012 },
  { src: "/hero/stills/s02.webp", start: 0.33, end: 0.5, z0: 1.03, z1: 1.1, dx: 0.016, dy: 0 },
  { src: "/hero/stills/s03.webp", start: 0.5, end: 0.557, z0: 1.05, z1: 1.12, dx: 0, dy: -0.008 },
  { src: "/hero/stills/s04.webp", start: 0.557, end: 0.613, z0: 1.1, z1: 1.04, dx: -0.012, dy: 0 },
  { src: "/hero/stills/s05.webp", start: 0.613, end: 0.67, z0: 1.12, z1: 1.03, dx: 0, dy: 0.008 },
  { src: "/hero/stills/s06.webp", start: 0.67, end: 0.727, z0: 1.02, z1: 1.09, dx: 0, dy: 0.01 },
  { src: "/hero/stills/s07.webp", start: 0.727, end: 0.783, z0: 1.09, z1: 1.03, dx: 0, dy: 0 },
  { src: "/hero/stills/s08.webp", start: 0.783, end: 0.84, z0: 1.02, z1: 1.08, dx: 0, dy: 0 },
  { src: "/hero/stills/s09.webp", start: 0.84, end: 0.893, z0: 1.02, z1: 1.07, dx: -0.012, dy: 0 },
  { src: "/hero/stills/s10.webp", start: 0.893, end: 0.947, z0: 1.02, z1: 1.08, dx: 0, dy: 0 },
  { src: "/hero/stills/s11.webp", start: 0.947, end: 1.0, z0: 1.1, z1: 1.02, dx: 0, dy: 0 },
] as const satisfies readonly HeroShot[];

export type HeroStageId =
  | "site"
  | "foundation"
  | "structure"
  | "shell"
  | "finishing"
  | "home";

export interface HeroStage {
  readonly id: HeroStageId;
  /** Rail number, e.g. "00". */
  readonly number: string;
  /** Short rail label, e.g. "Site". */
  readonly label: string;
  /** Eyebrow copy, e.g. "00 — SITE". */
  readonly kicker: string;
  readonly title: string;
  readonly body: string;
  /** Inclusive start of the stage, in scroll progress (0–1). */
  readonly start: number;
  /** Exclusive end of the stage, in scroll progress (0–1). */
  readonly end: number;
}

export const HERO_STAGES = [
  {
    id: "site",
    number: "00",
    label: "Site",
    kicker: "00 — SITE",
    title: "A plot, and a question.",
    body: "We read the land first — its levels, its light, and the way it already moves. Then we draw.",
    start: 0,
    end: 0.16,
  },
  {
    id: "foundation",
    number: "01",
    label: "Foundation",
    kicker: "01 — FOUNDATION",
    title: "Good homes start below ground.",
    body: "Soil tests, setting out, footings and plinth. The work no one photographs is the work everything rests on.",
    start: 0.16,
    end: 0.33,
  },
  {
    id: "structure",
    number: "02",
    label: "Structure",
    kicker: "02 — STRUCTURE",
    title: "Brick by brick, on a checked grid.",
    body: "Laterite and wire-cut brick rise between an RCC frame — every course plumbed, every opening set where the light asks.",
    start: 0.33,
    end: 0.5,
  },
  {
    id: "shell",
    number: "03",
    label: "Shell",
    kicker: "03 — SHELL",
    title: "Timber, tile, and the first coat.",
    body: "Hand-cut roof trusses, terracotta tiles and lime plaster close the house against the monsoon.",
    start: 0.5,
    end: 0.67,
  },
  {
    id: "finishing",
    number: "04",
    label: "Finishing",
    kicker: "04 — FINISHING",
    title: "Carved wood and cool stone.",
    body: "Granite steps, teak joinery and paint — the interior takes shape in the hands of carpenters and masons.",
    start: 0.67,
    end: 0.84,
  },
  {
    id: "home",
    number: "05",
    label: "Home",
    kicker: "05 — HOME",
    title: "And finally, a home.",
    body: "Lamps lit, brass polished, the courtyard filled with flowers. We hand over keys, not excuses.",
    start: 0.84,
    end: 1,
  },
] as const satisfies readonly HeroStage[];

/** Zero-based frame index for a 0–1 scroll progress value. */
export function frameIndexForProgress(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  return Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(p * (FRAME_COUNT - 1))));
}

/** Zero-based stage index for a 0–1 scroll progress value. */
export function stageIndexForProgress(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  for (let index = HERO_STAGES.length - 1; index >= 0; index -= 1) {
    if (p >= HERO_STAGES[index].start) return index;
  }
  return 0;
}

/** Public URL for a zero-based frame index. */
export function frameUrl(base: string, index: number): string {
  const frame = Math.min(FRAME_COUNT - 1, Math.max(0, Math.trunc(index)));
  return `${base}/f${String(frame + 1).padStart(4, "0")}.webp`;
}
