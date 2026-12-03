export type ProjectCategory = "Residential" | "Commercial" | "Interiors";

export interface Project {
  slug: string;
  title: string;
  category: ProjectCategory;
  location: string;
  year: string;
  area: string;
  summary: string;
  description: string;
  highlights: string[];
  cover: string;
  gallery: string[];
  featured: boolean;
  order: number;
}

export interface Service {
  slug: string;
  title: string;
  summary: string;
  description: string;
  deliverables: string[];
  image?: string;
  order: number;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  project: string;
  rating: number;
}

export interface Stat {
  value: string;
  label: string;
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
}

export interface SiteSettings {
  brandName: string;
  brandMark: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  instagram: string;
  whatsapp: string;
  mapEmbed: string;
  footerNote: string;
}

export interface HomeContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  scrollHint: string;
  introTitle: string;
  introBody: string;
  interiorsTitle: string;
  interiorsBody: string;
  stats: Stat[];
  /** Optional CMS overrides for the photoreal hero media. */
  heroPoster?: string;
  heroVideo?: string;
}

export interface AboutContent {
  storyTitle: string;
  story: string;
  missionTitle: string;
  mission: string;
  values: { title: string; description: string }[];
  team: TeamMember[];
}
