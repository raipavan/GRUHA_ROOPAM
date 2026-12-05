import { HD, hdSrc, hdSrcSet, type HDKey } from "./hdImages";
import type { SectionHeading } from "./types";

/**
 * Content model for the redesigned homepage (cinema hero, disciplines, work
 * rail, site-to-sanctuary collage, build stack). Every field is editable in
 * Strapi; these seeds render whenever the CMS is offline or a field is empty.
 */

export interface Picture {
  src: string;
  srcSet?: string;
  alt: string;
  portrait: boolean;
}

export interface ShowcaseItem {
  title: string;
  place: string;
  category: string;
  year: string;
  area: string;
  href: string;
  picture: Picture;
}

export interface Discipline {
  number: string;
  title: string;
  body: string;
  statValue: string;
  statLabel: string;
  services: string[];
  linkLabel: string;
  linkHref: string;
  picture: Picture;
  inset: Picture;
}

export interface BuildStep {
  title: string;
  body: string;
  weeks: string;
  specs: { label: string; value: string }[];
  picture: Picture;
}

export interface ShowcaseContent {
  cinemaEyebrow: string;
  cinemaTitle: string;
  cinemaPrimaryLabel: string;
  cinemaPrimaryHref: string;
  cinemaSecondaryLabel: string;
  cinemaPlateCaption: string;
  heroSlides: ShowcaseItem[];
  disciplinesHeading: SectionHeading;
  disciplines: Discipline[];
  workHeading: SectionHeading;
  workCategories: string[];
  workItems: ShowcaseItem[];
  sanctuaryEyebrow: string;
  sanctuaryStatement: string;
  sanctuaryTiles: ShowcaseItem[];
  buildHeading: SectionHeading;
  buildSteps: BuildStep[];
}

export function hdPicture(key: HDKey): Picture {
  return { src: hdSrc(key, 1920), srcSet: hdSrcSet(key), alt: HD[key].alt, portrait: HD[key].portrait };
}

/** Largest sharp source for preloading a full-screen slide. */
export function largestSrc(picture: Picture): string {
  const widest = picture.srcSet
    ?.split(",")
    .map((part) => part.trim().split(/\s+/))
    .sort((a, b) => parseInt(b[1] ?? "0") - parseInt(a[1] ?? "0"))[0]?.[0];
  return widest ?? picture.src;
}

const item = (
  key: HDKey,
  title: string,
  place: string,
  category: string,
  year = "",
  area = "",
): ShowcaseItem => ({ title, place, category, year, area, href: "/projects", picture: hdPicture(key) });

export const seedShowcase: ShowcaseContent = {
  cinemaEyebrow: "Construction & Interiors — Bangalore",
  cinemaTitle: "Built from the ground up. Finished to the last *detail.*",
  cinemaPrimaryLabel: "Book a private viewing",
  cinemaPrimaryHref: "/contact",
  cinemaSecondaryLabel: "What we build",
  cinemaPlateCaption: "One team · Structure to soft furnishing",
  heroSlides: [
    item("villaDusk", "The Lawn House", "Whitefield", "Construction"),
    item("grandHall", "The Marble Hall", "Sadashivanagar", "Interiors"),
    item("loungeNoir", "Noir Lounge", "Koramangala", "Interiors"),
    item("facadeDusk", "Board-formed Court", "Hebbal", "Construction"),
    item("suiteTeak", "The Teak Suite", "Indiranagar", "Interiors"),
    item("doubleHeight", "Double-height Salon", "Jayanagar", "Interiors"),
  ],
  disciplinesHeading: {
    eyebrow: "What we do",
    title: "Two crafts. One team, one *contract.*",
    body: "Most homes are handed between a builder and a decorator. Ours never change hands — the team that pours your footings also fits your last brass handle.",
  },
  disciplines: [
    {
      number: "01",
      title: "Construction",
      body: "Our own engineers and site crews take your plot from soil test to roof slab — RCC frame, masonry, MEP and waterproofing, built to a fixed, line-item BOQ.",
      statValue: "4.2M",
      statLabel: "sq ft built",
      services: ["Soil test & structural design", "RCC frame & slabs", "Masonry & plastering", "MEP & waterproofing", "Façade & landscape"],
      linkLabel: "Explore construction",
      linkHref: "/services",
      picture: hdPicture("slabRebar"),
      inset: hdPicture("foundation"),
    },
    {
      number: "02",
      title: "Interiors",
      body: "The same drawings carried inside by our own interior studio — joinery, stone, lighting and soft furnishing, made in our workshop and installed by our team.",
      statValue: "380+",
      statLabel: "interiors handed over",
      services: ["Space planning & 3D visualisation", "Bespoke joinery & wardrobes", "Stone, wood & lighting design", "Kitchens & bath suites", "Styling & soft furnishing"],
      linkLabel: "Explore interiors",
      linkHref: "/services",
      picture: hdPicture("loungeNoir"),
      inset: hdPicture("suiteTeak"),
    },
  ],
  workHeading: {
    eyebrow: "Selected work · Bangalore",
    title: "Homes we’ve *built & dressed.*",
    linkLabel: "All projects",
    linkHref: "/projects",
  },
  workCategories: ["Residences", "Interiors", "On site"],
  workItems: [
    item("villaDusk", "The Lawn House", "Whitefield", "Residences", "2024", "8,400 sq ft"),
    item("grandHall", "The Marble Hall", "Sadashivanagar", "Interiors", "2024", "3,100 sq ft"),
    item("facadeDusk", "Board-formed Court", "Hebbal", "Residences", "2023", "6,200 sq ft"),
    item("loungeNoir", "Noir Lounge", "Koramangala", "Interiors", "2024", "1,850 sq ft"),
    item("foundation", "Devanahalli Estate", "Devanahalli", "On site", "2025", "11,000 sq ft"),
    item("villaFront", "The Stone Villa", "Yelahanka", "Residences", "2023", "9,600 sq ft"),
    item("suiteTeak", "The Teak Suite", "Indiranagar", "Interiors", "2025", "780 sq ft"),
    item("archedLounge", "Vaulted Lounge", "JP Nagar", "Interiors", "2023", "1,400 sq ft"),
    item("slabRebar", "Hennur Residences", "Hennur", "On site", "2025", "22,000 sq ft"),
    item("doubleHeight", "Double-height Salon", "Jayanagar", "Interiors", "2024", "2,200 sq ft"),
    item("mediaWall", "The Media Residence", "HSR Layout", "Interiors", "2025", "2,650 sq ft"),
    item("livingStair", "Floating Stair House", "Bannerghatta Rd", "Residences", "2022", "5,400 sq ft"),
    item("masterGold", "Champagne Master", "Malleshwaram", "Interiors", "2023", "960 sq ft"),
  ],
  sanctuaryEyebrow: "From bare site to sanctuary",
  sanctuaryStatement:
    "Every Griha Roopam home starts as bare earth and a soil report. Eighteen months later it is lit, furnished and lived in — and not once did it leave our hands.",
  sanctuaryTiles: [
    item("excavation", "Excavation", "", "Fig. 01"),
    item("foundation", "Footings", "", "Fig. 02"),
    item("rebarCage", "Column cage", "", "Fig. 03"),
    item("slabRebar", "Roof slab", "", "Fig. 04"),
    item("facadeDusk", "Façade", "", "Fig. 05"),
    item("mediaWall", "Joinery", "", "Fig. 06"),
    item("suiteTeak", "Master suite", "", "Fig. 07"),
    item("villaDusk", "Handover", "", "Fig. 08"),
  ],
  buildHeading: {
    eyebrow: "How we build",
    title: "Seventy-two weeks, *six promises.*",
    body: "One fixed contract, one site team and a weekly report — from the first soil test to the day we hand you the keys.",
  },
  buildSteps: [
    {
      title: "Brief, site & design",
      body: "We walk your plot, test the soil and survey it, then design the house and its interiors together — plans, elevations and 3D walkthroughs you sign off room by room.",
      weeks: "Weeks 1–6",
      specs: [{ label: "Soil test", value: "SBC report" }, { label: "Design set", value: "Arch + interior" }],
      picture: hdPicture("excavation"),
    },
    {
      title: "Structure & foundations",
      body: "Our structural engineers size every footing and column. Excavation, PCC, footings and plinth beam are poured and cured under a full-time site engineer.",
      weeks: "Weeks 7–14",
      specs: [{ label: "Concrete", value: "M25 design mix" }, { label: "Steel", value: "Fe-550D TMT" }],
      picture: hdPicture("foundation"),
    },
    {
      title: "Frame & slabs",
      body: "Columns, beams and slabs rise floor by floor. Every pour is cube-tested and logged; you get photos and a progress report each week.",
      weeks: "Weeks 15–32",
      specs: [{ label: "Cube tests", value: "Every pour" }, { label: "Reports", value: "Weekly" }],
      picture: hdPicture("slabRebar"),
    },
    {
      title: "Envelope & services",
      body: "Masonry, plaster, waterproofing, electrical and plumbing — then windows, façade cladding and the landscape that frames the house.",
      weeks: "Weeks 33–52",
      specs: [{ label: "Waterproofing", value: "10-yr warranty" }, { label: "MEP", value: "Concealed, tested" }],
      picture: hdPicture("facadeDusk"),
    },
    {
      title: "Interiors & joinery",
      body: "Our interior studio takes over the same drawings: wardrobes, kitchens and panelling from our workshop, stone and lighting placed to the millimetre.",
      weeks: "Weeks 53–70",
      specs: [{ label: "Joinery", value: "In-house workshop" }, { label: "Finishes", value: "Sampled on site" }],
      picture: hdPicture("mediaWall"),
    },
    {
      title: "Styling & handover",
      body: "Furnished, styled, deep-cleaned and snag-free. You receive the keys, the as-built drawings and a ten-year structural warranty.",
      weeks: "Week 72",
      specs: [{ label: "Warranty", value: "10-yr structural" }, { label: "Handover", value: "As-built set" }],
      picture: hdPicture("villaDusk"),
    },
  ],
};

/** Splits "Text with *accent*" into plain and italic-gold runs. */
export function accentParts(text: string): { text: string; accent: boolean }[] {
  return text
    .split(/(\*[^*]+\*)/)
    .filter(Boolean)
    .map((part) => (part.startsWith("*") && part.endsWith("*") ? { text: part.slice(1, -1), accent: true } : { text: part, accent: false }));
}

/** Word list with an accent flag per word, for word-by-word reveals. */
export function accentWords(text: string): { word: string; accent: boolean }[] {
  return accentParts(text).flatMap((part) =>
    part.text
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => ({ word, accent: part.accent })),
  );
}
