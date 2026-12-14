export type ProjectCategory = "Residential" | "Commercial" | "Interiors";

export interface NavLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface SectionHeading {
  eyebrow: string;
  title: string;
  body?: string;
  linkLabel?: string;
  linkHref?: string;
}

export type FeatureIcon = "pricing" | "quality" | "schedule" | "team";

export interface Feature {
  title: string;
  body: string;
  icon: FeatureIcon;
}

export interface NumberedItem {
  number: string;
  title: string;
  body: string;
}

export interface HeroStageCopy {
  label: string;
  kicker: string;
  title: string;
  body: string;
}

export type SeoOgType = "website" | "article";
export type SeoTwitterCard = "summary_large_image" | "summary";
export type SeoSchemaType =
  | "Auto"
  | "None"
  | "WebPage"
  | "LocalBusiness"
  | "Service"
  | "ProfessionalService"
  | "Article"
  | "BlogPosting"
  | "NewsArticle"
  | "FAQPage"
  | "CreativeWork"
  | "CaseStudy";

export interface Seo {
  seoTitle?: string;
  seoDescription?: string;
  focusKeyword?: string;
  secondaryKeywords?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
  noFollow?: boolean;
  ogTitle?: string;
  ogDescription?: string;
  ogType?: SeoOgType;
  ogImage?: string;
  twitterCard?: SeoTwitterCard;
  h1Heading?: string;
  schemaType?: SeoSchemaType;
  customSchemaJson?: Record<string, unknown> | Record<string, unknown>[];
  metaTitle?: string;
  metaDescription?: string;
}

export interface FooterHeadings {
  explore: string;
  services: string;
  contact: string;
}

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
  seo?: Seo;
}

export interface Service {
  slug: string;
  title: string;
  summary: string;
  description: string;
  deliverables: string[];
  image?: string;
  gallery?: string[];
  order: number;
  seo?: Seo;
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

export interface Faq {
  question: string;
  answer: string;
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  /** CMS-managed headshot. Falls back to initials when empty. */
  photo?: string;
}

export interface SiteSettings {
  brandName: string;
  brandMark: string;
  /** CMS-managed logo; the bundled gold mark is used when empty. */
  logo?: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  hours: string;
  instagram: string;
  whatsapp: string;
  mapEmbed: string;
  footerNote: string;
  navLinks: NavLink[];
  serviceDropdownLinks: NavLink[];
  navCtaLabel: string;
  navCtaHref: string;
  footerExploreLinks: NavLink[];
  footerServices: string[];
  footerHeadings: FooterHeadings;
  notFoundEyebrow: string;
  notFoundTitle: string;
  notFoundBody: string;
  titleTemplate?: string;
  googleSiteVerification?: string;
  ga4MeasurementId?: string;
  gtmContainerId?: string;
  organizationSchemaJson?: Record<string, unknown> | Record<string, unknown>[];
  seo?: Seo;
}

export interface HomeContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  heroSecondaryCtaLabel: string;
  heroSecondaryCtaHref: string;
  scrollHint: string;
  heroStages: HeroStageCopy[];
  introEyebrow: string;
  introTitle: string;
  introBody: string;
  trustPoints: Feature[];
  marqueeWords: string[];
  interiorsEyebrow: string;
  interiorsTitle: string;
  interiorsBody: string;
  interiorsScrollHint: string;
  featuredHeading: SectionHeading;
  servicesHeading: SectionHeading;
  processHeading: SectionHeading;
  craftHeading: SectionHeading;
  craftTagline: string;
  craftItems: NumberedItem[];
  testimonialsHeading: SectionHeading;
  faqHeading: SectionHeading;
  ctaHeading: SectionHeading;
  /** Optional CMS image for the closing CTA band. */
  ctaImage?: string;
  stats: Stat[];
  /** Optional CMS-managed FAQ; the seeded list renders until Strapi is filled. */
  faqs?: Faq[];
  /** Optional CMS overrides for the photoreal hero media. */
  heroPoster?: string;
  heroVideo?: string;
  seo?: Seo;
}

export interface AboutContent {
  eyebrow: string;
  heroIntro: string;
  badgeText: string;
  storyEyebrow: string;
  storyTitle: string;
  story: string;
  missionEyebrow: string;
  missionTitle: string;
  mission: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  valuesHeading: SectionHeading;
  peopleHeading: SectionHeading;
  /** Optional CMS image for the story block; seeded render is the fallback. */
  storyImage?: string;
  values: { title: string; description: string }[];
  team: TeamMember[];
  seo?: Seo;
}

export interface ProjectsPageContent {
  eyebrow: string;
  title: string;
  intro: string;
  filterAllLabel: string;
  emptyMessage: string;
  detailBackLabel: string;
  detailBriefEyebrow: string;
  detailNextEyebrow: string;
  seo?: Seo;
}

export interface ServicesPageContent {
  eyebrow: string;
  title: string;
  intro: string;
  bandTitle: string;
  bandButtonLabel: string;
  bandButtonHref: string;
  seo?: Seo;
}

export interface ContactPageContent {
  eyebrow: string;
  title: string;
  intro: string;
  formEyebrow: string;
  formHeading: string;
  studioEyebrow: string;
  studioHeading: string;
  projectTypeOptions: string[];
  budgetOptions: string[];
  submitLabel: string;
  replyNote: string;
  successEyebrow: string;
  successTitle: string;
  successBody: string;
  successResetLabel: string;
  seo?: Seo;
}

export type BlogCategory =
  | "Construction"
  | "Interiors"
  | "Architecture"
  | "Project Management"
  | "Guides";

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverAlt: string;
  category: BlogCategory;
  author: string;
  authorRole: string;
  readTime: string;
  publishedDate: string;
  featured: boolean;
  order: number;
  seo?: Seo;
}

export interface BlogPageContent {
  eyebrow: string;
  title: string;
  intro: string;
  filterAllLabel: string;
  emptyMessage: string;
  detailBackLabel: string;
  relatedHeading: string;
  seo?: Seo;
}
