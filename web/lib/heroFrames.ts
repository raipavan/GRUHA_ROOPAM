/**
 * Single source of truth for the scroll-scrubbed construction hero.
 *
 * The master is a 10 s portrait (9:16) VFX construction reveal. It is encoded
 * by `node scripts/encode-hero-portrait.mjs` into:
 *   - hero-1080.mp4  desktop / tablet scrub (shown as a framed "monolith")
 *   - hero-720.mp4   phone scrub (fills the portrait screen natively)
 *   - hero-blur.mp4  tiny blurred plate that fills the desktop stage behind it
 *   - hero-audio.m4a optional soundtrack for the audio toggle
 *   - stills / stills-720: 12 frames for the iOS/Safari canvas fallback
 *
 * Keep this manifest free of browser APIs so it can be imported anywhere.
 */

const BASE = "/hero/portrait";

/** Landscape screens: 16:9 crop, denoised + sharpened 1920x1080 encode. */
export const HERO_VIDEO = `${BASE}/hero-desktop-hd.mp4`;
export const HERO_VIDEO_MOBILE = `${BASE}/hero-mobile-hd.mp4`;
export const HERO_VIDEO_BLUR = `${BASE}/hero-blur.mp4`;
export const HERO_AUDIO = `${BASE}/hero-audio.m4a`;
export const HERO_POSTER = `${BASE}/poster-desktop-hd.jpg`;
export const HERO_POSTER_MOBILE = `${BASE}/poster-mobile-hd.jpg`;
export const HERO_FINAL = `${BASE}/final.jpg`;

/** Source aspect ratio (width / height). */
export const HERO_ASPECT = 9 / 16;

export const HERO_STILL_COUNT = 12;

/** Fallback still for a 0-based index. */
export function heroStillSrc(index: number, mobile: boolean): string {
  const name = `s${String(index + 1).padStart(2, "0")}.webp`;
  return `${BASE}/${mobile ? "stills-720" : "stills"}/${name}`;
}

export type HeroStageId = "site" | "foundation" | "structure" | "shell" | "finishing" | "home";

export interface HeroCallout {
  /** Short spec label, e.g. "M25 RCC footing". */
  readonly label: string;
  /** Value / note, e.g. "1.8 m deep". */
  readonly value: string;
  /** Anchor point on the footage, as % of the video frame (0–100). */
  readonly x: number;
  readonly y: number;
}

export interface HeroStage {
  readonly id: HeroStageId;
  /** Rail number, e.g. "01". */
  readonly number: string;
  readonly label: string;
  readonly kicker: string;
  readonly title: string;
  readonly body: string;
  /** Inclusive start of the stage, in scroll progress (0–1). */
  readonly start: number;
  /** Exclusive end of the stage, in scroll progress (0–1). */
  readonly end: number;
  /** Gold leader-line callouts drawn onto the footage during this stage. */
  readonly callouts: readonly HeroCallout[];
  /** Architectural metadata for the stage strip. */
  readonly meta: readonly { label: string; value: string }[];
}

/**
 * Stage boundaries follow the cuts in the footage (10.04 s master):
 * site 0–1.2 s · foundation 1.2–3.2 s · structure 3.2–5.4 s ·
 * shell 5.4–7.0 s · finishing 7.0–8.6 s · home 8.6–10 s.
 */
export const HERO_STAGES = [
  {
    id: "site",
    number: "01",
    label: "Site",
    kicker: "01 — Site",
    title: "Every landmark begins as open ground.",
    body: "Survey, soil investigation and setting-out. We read the plot’s levels, drainage and light before a single machine moves.",
    start: 0,
    end: 0.12,
    callouts: [
      { label: "Topographic survey", value: "±5 mm DGPS", x: 30, y: 58 },
      { label: "Soil bearing", value: "200 kN/m²", x: 66, y: 70 },
    ],
    meta: [
      { label: "Phase", value: "Pre-construction" },
      { label: "Duration", value: "3–4 weeks" },
    ],
  },
  {
    id: "foundation",
    number: "02",
    label: "Foundation",
    kicker: "02 — Foundation",
    title: "Strength, poured below ground.",
    body: "Excavation, Fe-550D rebar cages and M25 isolated footings, cured for 28 days. The work no one photographs is the work everything rests on.",
    start: 0.12,
    end: 0.32,
    callouts: [
      { label: "Rebar cage", value: "Fe-550D · 16 mm", x: 54, y: 30 },
      { label: "RCC footing", value: "M25 · 1.8 m deep", x: 40, y: 62 },
      { label: "Curing", value: "28 days", x: 70, y: 78 },
    ],
    meta: [
      { label: "Concrete", value: "M25 design mix" },
      { label: "Inspection", value: "Pre-pour sign-off" },
    ],
  },
  {
    id: "structure",
    number: "03",
    label: "Structure",
    kicker: "03 — Structure",
    title: "A frame engineered to stand for generations.",
    body: "Steel and RCC columns rise on a checked grid — plumbed, braced and load-tested before the first slab is cast.",
    start: 0.32,
    end: 0.54,
    callouts: [
      { label: "Column grid", value: "6.0 × 6.0 m", x: 50, y: 34 },
      { label: "Structural steel", value: "IS 2062 E350", x: 30, y: 54 },
      { label: "Slab", value: "200 mm PT", x: 64, y: 72 },
    ],
    meta: [
      { label: "Design life", value: "100 years" },
      { label: "Seismic", value: "Zone III compliant" },
    ],
  },
  {
    id: "shell",
    number: "04",
    label: "Shell",
    kicker: "04 — Shell",
    title: "Floor by floor, the volume takes shape.",
    body: "Slabs, cantilevered balconies and the building envelope close in — every opening set where the light and the breeze ask for it.",
    start: 0.54,
    end: 0.7,
    callouts: [
      { label: "Floor-to-floor", value: "3.6 m", x: 46, y: 40 },
      { label: "Cantilever", value: "2.4 m balcony", x: 68, y: 60 },
    ],
    meta: [
      { label: "Envelope", value: "AAC + thermal break" },
      { label: "Waterproofing", value: "Crystalline + membrane" },
    ],
  },
  {
    id: "finishing",
    number: "05",
    label: "Finishing",
    kicker: "05 — Finishing",
    title: "Façade, glass and timber, finished by hand.",
    body: "Fluted timber screens, frameless balustrades and stone cladding — detailed to the millimetre and inspected room by room.",
    start: 0.7,
    end: 0.86,
    callouts: [
      { label: "Timber fins", value: "Burma teak", x: 60, y: 44 },
      { label: "Balustrade", value: "12 mm toughened", x: 38, y: 58 },
      { label: "Cladding", value: "Honed granite", x: 30, y: 76 },
    ],
    meta: [
      { label: "Snag checks", value: "212-point list" },
      { label: "Finishes", value: "Low-VOC throughout" },
    ],
  },
  {
    id: "home",
    number: "06",
    label: "Home",
    kicker: "06 — Home",
    title: "And finally, a home.",
    body: "Landscaped, lit and handed over with as-built drawings and a warranty file. We hand over keys, not excuses.",
    start: 0.86,
    end: 1,
    callouts: [
      { label: "Handover", value: "As-built set + warranty", x: 50, y: 42 },
      { label: "Landscape", value: "Native planting", x: 30, y: 72 },
    ],
    meta: [
      { label: "Warranty", value: "10-yr structural" },
      { label: "After-care", value: "12-month service" },
    ],
  },
] as const satisfies readonly HeroStage[];

export interface HeroStageCopyInput {
  label?: string;
  kicker?: string;
  title?: string;
  body?: string;
}

/**
 * Copy written for the previous (Kerala stills) hero. CMS entries that still
 * hold it are ignored so the new footage is never captioned with stale text.
 */
const LEGACY_TITLES = new Set([
  "A plot, and a question.",
  "Good homes start below ground.",
  "Brick by brick, on a checked grid.",
  "Timber, tile, and the first coat.",
  "Carved wood and cool stone.",
]);

/** Merge CMS stage copy onto the fixed scroll timing manifest. */
export function mergeHeroStages(cmsStages?: readonly HeroStageCopyInput[]): HeroStage[] {
  return HERO_STAGES.map((stage, index) => {
    const custom = cmsStages?.[index];
    if (!custom || (custom.title && LEGACY_TITLES.has(custom.title))) return stage;
    if (custom.kicker && /^0\d — /.test(custom.kicker) && custom.kicker.startsWith("0" + index)) {
      // Legacy 00-based numbering — keep our 01-based kicker.
      return { ...stage, title: custom.title || stage.title, body: custom.body || stage.body };
    }
    return {
      ...stage,
      label: custom.label || stage.label,
      kicker: custom.kicker || stage.kicker,
      title: custom.title || stage.title,
      body: custom.body || stage.body,
    };
  });
}

/** Zero-based stage index for a 0–1 scroll progress value. */
export function stageIndexForProgress(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  for (let index = HERO_STAGES.length - 1; index >= 0; index -= 1) {
    if (p >= HERO_STAGES[index].start) return index;
  }
  return 0;
}
