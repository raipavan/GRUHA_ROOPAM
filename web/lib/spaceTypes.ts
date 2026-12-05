import type { SectionHeading } from "./types";

export type SpaceTier = "flagship" | "lifestyle";

export interface SpaceSpec {
  label: string;
  value: string;
}

/** A named zone of the flagship villa (gallery, carousel and floor-plan pin). */
export interface Space {
  slug: string;
  title: string;
  shortTitle: string;
  tier: SpaceTier;
  order: number;
  /** 1280 px image URL (local lux render or CMS media). */
  image: string;
  alt: string;
  tagline: string;
  body: string;
  areaSqft: number;
  dimensions: string;
  materials: SpaceSpec[];
  tags: string[];
  /** Floor-plan pin position, % of the plan width / height. */
  planX: number;
  planY: number;
  projectSlug?: string;
}

export interface LuxeHomeContent {
  visionEyebrow: string;
  visionTitle: string;
  visionBody: string;
  visionPoints: { label: string; value: string }[];
  visionImage?: string;
  visionSrcSet?: string;
  visionAlt?: string;
  visionCaption: string;
  visionTag: string;
  flagshipHeading: SectionHeading;
  lifestyleHeading: SectionHeading;
  blueprintHeading: SectionHeading;
  blueprintNote: string;
}
