/**
 * HD photography (2560 px masters, responsive WebP at 2560 / 1920 / 1280 / 768).
 * Source: Pexels — free for commercial use, no attribution required.
 * Re-encode from web/hero-source/hd/ if a master changes.
 */

export const HD_WIDTHS = [2560, 1920, 1280, 768] as const;

export const HD = {
  villaDusk: { alt: "A contemporary villa glowing at dusk across its lawn and pool", portrait: false },
  facadeDusk: { alt: "Board-formed concrete façade lit at dusk, with a landscaped entry court", portrait: true },
  villaFront: { alt: "A stone-clad residence with a triple car porch and roof garden", portrait: false },
  loungeNoir: { alt: "A dark, double-height lounge with smoked glass, brass and leather", portrait: true },
  mediaWall: { alt: "Living room with a fluted media wall and back-lit display niches", portrait: true },
  suiteTeak: { alt: "Master suite with a full-width teak headboard wall and warm cove lighting", portrait: true },
  livingStair: { alt: "Family living room with a floating glass-railed staircase", portrait: false },
  doubleHeight: { alt: "Double-height formal living with sheer drapes and a crystal chandelier", portrait: true },
  archedLounge: { alt: "A vaulted lounge seen through a plastered arch, with timber ceiling beams", portrait: false },
  grandHall: { alt: "A marble grand hall with columns and a sculpted spiral stair", portrait: false },
  masterGold: { alt: "A classic master bedroom in champagne and gold", portrait: false },
  foundation: { alt: "Foundation trenches with rebar cages and formwork on site", portrait: false },
  slabRebar: { alt: "Site crew tying the rebar mat for a roof slab", portrait: true },
  excavation: { alt: "An excavator digging the foundation pit", portrait: true },
  rebarCage: { alt: "Hands tying a column rebar cage", portrait: false },
} as const;

export type HDKey = keyof typeof HD;

const slug = (key: HDKey) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

export function hdSrc(key: HDKey, width: (typeof HD_WIDTHS)[number] = 1920): string {
  return `/images/hd/${slug(key)}-${width}.webp`;
}

export function hdSrcSet(key: HDKey): string {
  return HD_WIDTHS.map((w) => `${hdSrc(key, w)} ${w}w`).join(", ");
}

export function hdAlt(key: HDKey): string {
  return HD[key].alt;
}

/** Spread onto an <img> for a responsive, HD, full-bleed image. */
export function hdImg(key: HDKey, sizes = "100vw") {
  return { src: hdSrc(key, 1920), srcSet: hdSrcSet(key), sizes, alt: HD[key].alt };
}
