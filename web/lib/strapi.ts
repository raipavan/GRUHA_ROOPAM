import {
  seedAbout,
  seedBlogPage,
  seedBlogPosts,
  seedContactPage,
  seedHome,
  seedProcess,
  seedProjects,
  seedProjectsPage,
  seedServices,
  seedServicesPage,
  seedSettings,
  seedTestimonials,
} from "./seed";
import type {
  AboutContent,
  BlogCategory,
  BlogPageContent,
  BlogPost,
  ContactPageContent,
  Feature,
  FeatureIcon,
  HeroStageCopy,
  HomeContent,
  NavLink,
  NumberedItem,
  ProcessStep,
  Project,
  ProjectsPageContent,
  SectionHeading,
  Seo,
  SeoOgType,
  SeoSchemaType,
  SeoTwitterCard,
  Service,
  ServicesPageContent,
  SiteSettings,
  TeamMember,
  Testimonial,
} from "./types";
import { seedLuxeHome, seedSpaces } from "./seedLuxe";
import type { LuxeHomeContent, Space, SpaceSpec } from "./spaceTypes";
import { hdPicture, seedShowcase, type Picture, type ShowcaseContent, type ShowcaseItem } from "./showcase";
import type { HDKey } from "./hdImages";

const STRAPI_URL = (process.env.STRAPI_URL ?? "http://localhost:1337").replace(/\/$/, "");
const PUBLIC_STRAPI_URL = (process.env.NEXT_PUBLIC_STRAPI_URL ?? STRAPI_URL).replace(/\/$/, "");
const STRAPI_TOKEN = process.env.STRAPI_TOKEN;
const STRICT = process.env.STRAPI_REQUIRED === "true";

const revalidate = Number(process.env.STRAPI_REVALIDATE ?? 15);

/**
 * Cheap TCP probe so an offline CMS never produces a failed `fetch` (which
 * Next.js surfaces as a console error). When it is down, every getter quietly
 * returns the bundled seed content. Cached briefly so a page render probes once.
 * Skipped when STRAPI_REQUIRED is set: then a missing CMS must fail loudly.
 */
let probe: { at: number; ok: Promise<boolean> } | null = null;
const PROBE_TTL_MS = 5000;

function cmsReachable(): Promise<boolean> {
  if (STRICT) return Promise.resolve(true);
  const now = Date.now();
  if (probe && now - probe.at < PROBE_TTL_MS) return probe.ok;
  const ok = (async () => {
    try {
      const { connect } = await import("node:net");
      const url = new URL(STRAPI_URL);
      const port = Number(url.port) || (url.protocol === "https:" ? 443 : 80);
      return await new Promise<boolean>((resolve) => {
        const socket = connect({ host: url.hostname, port });
        const done = (value: boolean) => {
          socket.destroy();
          resolve(value);
        };
        socket.setTimeout(1200, () => done(false));
        socket.once("connect", () => done(true));
        socket.once("error", () => done(false));
      });
    } catch {
      return false;
    }
  })();
  probe = { at: now, ok };
  return ok;
}

async function api<T>(path: string): Promise<T | null> {
  if (!(await cmsReachable())) return null;
  try {
    const response = await fetch(`${STRAPI_URL}/api/${path}`, {
      headers: STRAPI_TOKEN ? { Authorization: `Bearer ${STRAPI_TOKEN}` } : {},
      next: { revalidate, tags: ["strapi"] },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) {
      if (STRICT) {
        throw new Error(`[strapi] required fetch failed (${response.status}): ${path}`);
      }
      return null;
    }
    return (await response.json()) as T;
  } catch (error) {
    if (STRICT) {
      throw error instanceof Error
        ? error
        : new Error(`[strapi] required fetch failed: ${path}`);
    }
    return null;
  }
}

/**
 * Strapi 5 rejects mixing `populate=*` with nested `populate[seo][populate]=...`.
 * Build explicit `populate[key]=true` parameters plus `populate[seo][populate][ogImage]=true`.
 */
function buildPopulate(keys: string[], withSeo = true): string {
  const params = new URLSearchParams();
  for (const key of keys) {
    params.append(`populate[${key}]`, "true");
  }
  if (withSeo) {
    params.append("populate[seo][populate][ogImage]", "true");
  }
  return params.toString();
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type AnyRecord = Record<string, any>;

function mediaUrl(media: any): string | undefined {
  if (!media) return undefined;
  if (typeof media === "string") return media;
  const node = media.url ? media : media.data?.attributes ?? media.data;
  const url: string | undefined = node?.url;
  if (!url) return undefined;
  return url.startsWith("http") ? url : `${PUBLIC_STRAPI_URL}${url}`;
}

function mediaList(value: any): string[] {
  if (!Array.isArray(value)) return [];
  return value.map(mediaUrl).filter((url): url is string => Boolean(url));
}

function mergeFilled<T extends object>(base: T, extra: AnyRecord | null | undefined): T {
  if (!extra) return base;
  const merged: AnyRecord = { ...base };
  for (const key of Object.keys(base)) {
    const value = extra[key];
    if (value === undefined || value === null || value === "") continue;
    // An empty repeatable field in the CMS means "not filled in yet", not
    // "hide the seeded content" — keep the seed until an editor adds entries.
    if (Array.isArray(value) && value.length === 0) continue;
    merged[key] = value;
  }
  return merged as T;
}

function mapHeading(fallback: SectionHeading, raw: AnyRecord | null | undefined): SectionHeading {
  if (!raw || typeof raw !== "object") return fallback;
  return mergeFilled(fallback, raw);
}

const VALID_OG_TYPES = new Set<SeoOgType>(["website", "article"]);
const VALID_TWITTER_CARDS = new Set<SeoTwitterCard>(["summary_large_image", "summary"]);
const VALID_SCHEMA_TYPES = new Set<SeoSchemaType>([
  "Auto",
  "None",
  "WebPage",
  "LocalBusiness",
  "Service",
  "ProfessionalService",
  "Article",
  "BlogPosting",
  "NewsArticle",
  "FAQPage",
  "CreativeWork",
  "CaseStudy",
]);

function strVal(val: unknown): string | undefined {
  if (typeof val !== "string") return undefined;
  const trimmed = val.trim();
  return trimmed || undefined;
}

function mapSeo(fallback: Seo | undefined, raw: AnyRecord | null | undefined): Seo | undefined {
  if (!raw || typeof raw !== "object") return fallback;
  const seoTitle = strVal(raw.seoTitle) ?? strVal(raw.metaTitle) ?? fallback?.seoTitle ?? fallback?.metaTitle;
  const seoDescription =
    strVal(raw.seoDescription) ?? strVal(raw.metaDescription) ?? fallback?.seoDescription ?? fallback?.metaDescription;
  const ogTypeRaw = strVal(raw.ogType) as SeoOgType | undefined;
  const twitterCardRaw = strVal(raw.twitterCard) as SeoTwitterCard | undefined;
  const schemaTypeRaw = strVal(raw.schemaType) as SeoSchemaType | undefined;

  return {
    seoTitle,
    seoDescription,
    metaTitle: strVal(raw.metaTitle) ?? seoTitle,
    metaDescription: strVal(raw.metaDescription) ?? seoDescription,
    focusKeyword: strVal(raw.focusKeyword) ?? fallback?.focusKeyword,
    secondaryKeywords: strVal(raw.secondaryKeywords) ?? fallback?.secondaryKeywords,
    canonicalUrl: strVal(raw.canonicalUrl) ?? fallback?.canonicalUrl,
    noIndex: typeof raw.noIndex === "boolean" ? raw.noIndex : fallback?.noIndex ?? false,
    noFollow: typeof raw.noFollow === "boolean" ? raw.noFollow : fallback?.noFollow ?? false,
    ogTitle: strVal(raw.ogTitle) ?? fallback?.ogTitle,
    ogDescription: strVal(raw.ogDescription) ?? fallback?.ogDescription,
    ogType: ogTypeRaw && VALID_OG_TYPES.has(ogTypeRaw) ? ogTypeRaw : fallback?.ogType ?? "website",
    ogImage: mediaUrl(raw.ogImage) ?? fallback?.ogImage,
    twitterCard:
      twitterCardRaw && VALID_TWITTER_CARDS.has(twitterCardRaw)
        ? twitterCardRaw
        : fallback?.twitterCard ?? "summary_large_image",
    h1Heading: strVal(raw.h1Heading) ?? fallback?.h1Heading,
    schemaType:
      schemaTypeRaw && VALID_SCHEMA_TYPES.has(schemaTypeRaw) ? schemaTypeRaw : fallback?.schemaType ?? "Auto",
    customSchemaJson:
      raw.customSchemaJson && typeof raw.customSchemaJson === "object"
        ? raw.customSchemaJson
        : fallback?.customSchemaJson,
  };
}

function mapLinks(fallback: NavLink[], raw: any): NavLink[] {
  if (!Array.isArray(raw) || raw.length === 0) return fallback;
  const mapped = raw
    .map((row: AnyRecord) => ({
      label: String(row?.label ?? "").trim(),
      href: String(row?.href ?? "").trim(),
      external: Boolean(row?.external),
    }))
    .filter((item) => item.label && item.href);
  return mapped.length ? mapped : fallback;
}

function mapStringList(fallback: string[], raw: any): string[] {
  if (!Array.isArray(raw) || raw.length === 0) return fallback;
  const cleaned = raw.map((item) => String(item ?? "").trim()).filter(Boolean);
  return cleaned.length ? cleaned : fallback;
}

function mapHeroStages(fallback: HeroStageCopy[], raw: any): HeroStageCopy[] {
  if (!Array.isArray(raw) || raw.length === 0) return fallback;
  return fallback.map((base, index) => mergeFilled(base, raw[index]));
}

const VALID_ICONS = new Set<FeatureIcon>(["pricing", "quality", "schedule", "team"]);

function mapFeatures(fallback: Feature[], raw: any): Feature[] {
  if (!Array.isArray(raw) || raw.length === 0) return fallback;
  const mapped = raw
    .map((row: AnyRecord, index: number): Feature => {
      const base = fallback[index % fallback.length];
      const iconRaw = String(row?.icon ?? "");
      return {
        title: String(row?.title ?? base.title),
        body: String(row?.body ?? base.body),
        icon: VALID_ICONS.has(iconRaw as FeatureIcon) ? (iconRaw as FeatureIcon) : base.icon,
      };
    })
    .filter((item) => item.title);
  return mapped.length ? mapped : fallback;
}

function mapNumberedItems(fallback: NumberedItem[], raw: any): NumberedItem[] {
  if (!Array.isArray(raw) || raw.length === 0) return fallback;
  const mapped = raw
    .map((row: AnyRecord, index: number): NumberedItem => ({
      number: String(row?.number ?? String(index + 1).padStart(2, "0")),
      title: String(row?.title ?? ""),
      body: String(row?.body ?? ""),
    }))
    .filter((item) => item.title);
  return mapped.length ? mapped : fallback;
}

function mapProject(row: AnyRecord, index: number): Project {
  const slug = row.slug ?? String(row.documentId ?? row.id ?? index);
  const fallback = seedProjects.find((project) => project.slug === slug) ?? seedProjects[index % seedProjects.length];
  const cover = mediaUrl(row.cover) ?? fallback.cover;
  const gallery = mediaList(row.gallery);
  return {
    slug,
    title: row.title ?? fallback.title,
    category: row.category ?? fallback.category,
    location: row.location ?? fallback.location,
    year: row.year ?? fallback.year,
    area: row.area ?? fallback.area,
    summary: row.summary ?? fallback.summary,
    description: row.description ?? fallback.description,
    highlights: Array.isArray(row.highlights) ? row.highlights : fallback.highlights,
    cover,
    gallery: gallery.length ? gallery : [cover, ...fallback.gallery.filter((src) => src !== fallback.cover)],
    featured: row.featured ?? fallback.featured,
    order: row.order ?? fallback.order,
    seo: mapSeo(fallback.seo, row.seo),
  };
}

function mapService(row: AnyRecord, index: number): Service {
  const slug = row.slug ?? String(row.documentId ?? row.id ?? index);
  const fallback = seedServices.find((service) => service.slug === slug) ?? seedServices[index % seedServices.length];
  const gallery = mediaList(row.gallery);
  return {
    slug,
    title: row.title ?? fallback.title,
    summary: row.summary ?? fallback.summary,
    description: row.description ?? fallback.description,
    deliverables: Array.isArray(row.deliverables) ? row.deliverables : fallback.deliverables,
    image: mediaUrl(row.image) ?? fallback.image,
    gallery: gallery.length ? gallery : fallback.gallery,
    order: row.order ?? fallback.order,
    seo: mapSeo(fallback.seo, row.seo),
  };
}

function mapProcess(row: AnyRecord, index: number): ProcessStep {
  return {
    number: row.number ?? String(index + 1).padStart(2, "0"),
    title: row.title ?? seedProcess[index]?.title ?? "",
    description: row.description ?? seedProcess[index]?.description ?? "",
  };
}

function mapTestimonial(row: AnyRecord, index: number): Testimonial {
  return {
    quote: row.quote ?? seedTestimonials[index]?.quote ?? "",
    author: row.author ?? seedTestimonials[index]?.author ?? "",
    role: row.role ?? seedTestimonials[index]?.role ?? "",
    project: row.project ?? seedTestimonials[index]?.project ?? "",
    rating: row.rating ?? 5,
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const query = buildPopulate(["logo", "navLinks", "serviceDropdownLinks", "footerExploreLinks"]);
  const payload = await api<{ data: AnyRecord | null }>(`site-setting?${query}`);
  const data = payload?.data;
  const merged = mergeFilled(seedSettings, data ?? null);
  const logo = mediaUrl(data?.logo);
  if (logo) merged.logo = logo;
  merged.navLinks = mapLinks(seedSettings.navLinks, data?.navLinks);
  merged.serviceDropdownLinks = mapLinks(seedSettings.serviceDropdownLinks, data?.serviceDropdownLinks);
  merged.footerExploreLinks = mapLinks(seedSettings.footerExploreLinks, data?.footerExploreLinks);
  merged.footerServices = mapStringList(seedSettings.footerServices, data?.footerServices);
  merged.footerHeadings = mergeFilled(seedSettings.footerHeadings, data?.footerHeadings);
  if (strVal(data?.titleTemplate)) merged.titleTemplate = strVal(data?.titleTemplate);
  if (strVal(data?.googleSiteVerification)) merged.googleSiteVerification = strVal(data?.googleSiteVerification);
  if (strVal(data?.ga4MeasurementId)) merged.ga4MeasurementId = strVal(data?.ga4MeasurementId);
  if (strVal(data?.gtmContainerId)) merged.gtmContainerId = strVal(data?.gtmContainerId);
  if (data?.organizationSchemaJson && typeof data.organizationSchemaJson === "object") {
    merged.organizationSchemaJson = data.organizationSchemaJson;
  }
  merged.seo = mapSeo(seedSettings.seo, data?.seo);
  return merged;
}

export async function getHomepage(): Promise<HomeContent> {
  const query = buildPopulate([
    "heroStages",
    "trustPoints",
    "featuredHeading",
    "servicesHeading",
    "processHeading",
    "craftHeading",
    "craftItems",
    "testimonialsHeading",
    "faqHeading",
    "ctaHeading",
    "ctaImage",
    "stats",
    "faqs",
    "heroPoster",
    "heroVideo",
  ]);
  const payload = await api<{ data: AnyRecord | null }>(`homepage?${query}`);
  const data = payload?.data;
  const merged = mergeFilled(seedHome, data ?? null);

  merged.heroStages = mapHeroStages(seedHome.heroStages, data?.heroStages);
  merged.trustPoints = mapFeatures(seedHome.trustPoints, data?.trustPoints);
  merged.marqueeWords = mapStringList(seedHome.marqueeWords, data?.marqueeWords);
  merged.craftItems = mapNumberedItems(seedHome.craftItems, data?.craftItems);

  merged.featuredHeading = mapHeading(seedHome.featuredHeading, data?.featuredHeading);
  merged.servicesHeading = mapHeading(seedHome.servicesHeading, data?.servicesHeading);
  merged.processHeading = mapHeading(seedHome.processHeading, data?.processHeading);
  merged.craftHeading = mapHeading(seedHome.craftHeading, data?.craftHeading);
  merged.testimonialsHeading = mapHeading(seedHome.testimonialsHeading, data?.testimonialsHeading);
  merged.faqHeading = mapHeading(seedHome.faqHeading, data?.faqHeading);
  merged.ctaHeading = mapHeading(seedHome.ctaHeading, data?.ctaHeading);

  if (Array.isArray(data?.stats) && data.stats.length) {
    merged.stats = data.stats.map((stat: AnyRecord) => ({
      value: stat.value ?? "",
      label: stat.label ?? "",
    }));
  }

  const heroPoster = mediaUrl(data?.heroPoster);
  const heroVideo = mediaUrl(data?.heroVideo);
  const ctaImage = mediaUrl(data?.ctaImage);
  if (heroPoster) merged.heroPoster = heroPoster;
  if (heroVideo) merged.heroVideo = heroVideo;
  if (ctaImage) merged.ctaImage = ctaImage;

  if (Array.isArray(data?.faqs) && data.faqs.length) {
    const faqs = data.faqs
      .map((row: AnyRecord) => ({
        question: row.question ?? "",
        answer: row.answer ?? "",
      }))
      .filter((faq: { question: string; answer: string }) => faq.question && faq.answer);
    if (faqs.length) merged.faqs = faqs;
  }

  merged.seo = mapSeo(seedHome.seo, data?.seo);
  return merged;
}

export async function getAbout(): Promise<AboutContent> {
  const query = buildPopulate(["storyImage", "values", "valuesHeading", "peopleHeading"]);
  const payload = await api<{ data: AnyRecord | null }>(`about-page?${query}`);
  const data = payload?.data;
  const merged = mergeFilled(seedAbout, data ?? null);
  merged.valuesHeading = mapHeading(seedAbout.valuesHeading, data?.valuesHeading);
  merged.peopleHeading = mapHeading(seedAbout.peopleHeading, data?.peopleHeading);
  if (Array.isArray(data?.values) && data.values.length) merged.values = data.values;
  if (data?.storyImage) {
    merged.storyImage = mediaUrl(data.storyImage) ?? seedAbout.storyImage;
  }
  merged.seo = mapSeo(seedAbout.seo, data?.seo);
  return merged;
}

export async function getProjectsPage(): Promise<ProjectsPageContent> {
  const query = buildPopulate([]);
  const payload = await api<{ data: AnyRecord | null }>(`projects-page?${query}`);
  const data = payload?.data;
  const merged = mergeFilled(seedProjectsPage, data ?? null);
  merged.seo = mapSeo(seedProjectsPage.seo, data?.seo);
  return merged;
}

export async function getServicesPage(): Promise<ServicesPageContent> {
  const query = buildPopulate([]);
  const payload = await api<{ data: AnyRecord | null }>(`services-page?${query}`);
  const data = payload?.data;
  const merged = mergeFilled(seedServicesPage, data ?? null);
  merged.seo = mapSeo(seedServicesPage.seo, data?.seo);
  return merged;
}

export async function getContactPage(): Promise<ContactPageContent> {
  const query = buildPopulate([]);
  const payload = await api<{ data: AnyRecord | null }>(`contact-page?${query}`);
  const data = payload?.data;
  const merged = mergeFilled(seedContactPage, data ?? null);
  merged.projectTypeOptions = mapStringList(seedContactPage.projectTypeOptions, data?.projectTypeOptions);
  merged.budgetOptions = mapStringList(seedContactPage.budgetOptions, data?.budgetOptions);
  merged.seo = mapSeo(seedContactPage.seo, data?.seo);
  return merged;
}

export async function getProjects(): Promise<Project[]> {
  const payload = await api<{ data: AnyRecord[] }>(
    "projects?populate[cover]=true&populate[gallery]=true&populate[seo][populate][ogImage]=true&sort=order:asc",
  );
  const rows = payload?.data;
  if (!rows?.length) return [...seedProjects].sort((a, b) => a.order - b.order);
  return rows.map(mapProject);
}

export async function getFeaturedProjects(): Promise<Project[]> {
  const projects = await getProjects();
  const featured = projects.filter((project) => project.featured);
  return (featured.length ? featured : projects).slice(0, 3);
}

export async function getProject(slug: string): Promise<Project | null> {
  const payload = await api<{ data: AnyRecord[] }>(
    `projects?filters[slug][$eq]=${encodeURIComponent(slug)}&populate[cover]=true&populate[gallery]=true&populate[seo][populate][ogImage]=true`,
  );
  const row = payload?.data?.[0];
  if (row) return mapProject(row, 0);
  return seedProjects.find((project) => project.slug === slug) ?? null;
}

export async function getServices(): Promise<Service[]> {
  const payload = await api<{ data: AnyRecord[] }>(
    "services?populate[image]=true&populate[gallery]=true&populate[seo][populate][ogImage]=true&sort=order:asc",
  );
  const rows = payload?.data;
  if (!rows?.length) return [...seedServices].sort((a, b) => a.order - b.order);
  return rows.map(mapService);
}

export async function getService(slug: string): Promise<Service | null> {
  const payload = await api<{ data: AnyRecord[] }>(
    `services?filters[slug][$eq]=${encodeURIComponent(slug)}&populate[image]=true&populate[gallery]=true&populate[seo][populate][ogImage]=true`,
  );
  const row = payload?.data?.[0];
  if (row) return mapService(row, 0);
  return seedServices.find((service) => service.slug === slug) ?? null;
}

export async function getProcess(): Promise<ProcessStep[]> {
  const payload = await api<{ data: AnyRecord[] }>("process-steps?sort=order:asc");
  const rows = payload?.data;
  if (!rows?.length) return seedProcess;
  return rows.map(mapProcess);
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const payload = await api<{ data: AnyRecord[] }>("testimonials?sort=order:asc");
  const rows = payload?.data;
  if (!rows?.length) return seedTestimonials;
  return rows.map(mapTestimonial);
}

export async function getTeam(): Promise<TeamMember[]> {
  const payload = await api<{ data: AnyRecord[] }>("team-members?populate[photo]=true&sort=order:asc");
  const rows = payload?.data;
  if (!rows?.length) return seedAbout.team;
  return rows.map((row, index) => ({
    name: row.name ?? seedAbout.team[index]?.name ?? "",
    role: row.role ?? seedAbout.team[index]?.role ?? "",
    bio: row.bio ?? seedAbout.team[index]?.bio ?? "",
    photo: mediaUrl(row.photo) ?? seedAbout.team[index]?.photo,
  }));
}

/* ------------------------------------------------------------------------ */
/* Luxe redesign: villa spaces + homepage section copy                       */
/* ------------------------------------------------------------------------ */

function mapSpace(row: AnyRecord, index: number): Space {
  const fallback = seedSpaces.find((space) => space.slug === row.slug) ?? seedSpaces[index] ?? seedSpaces[0];
  const materials: SpaceSpec[] = Array.isArray(row.materials)
    ? row.materials
        .filter((item: AnyRecord) => item?.label && item?.value)
        .map((item: AnyRecord) => ({ label: String(item.label), value: String(item.value) }))
    : [];
  const tags = Array.isArray(row.tags) ? row.tags.map(String).filter(Boolean) : [];
  return {
    slug: row.slug ?? fallback.slug,
    title: row.title || fallback.title,
    shortTitle: row.shortTitle || fallback.shortTitle,
    tier: row.tier === "flagship" || row.tier === "lifestyle" ? row.tier : fallback.tier,
    order: typeof row.order === "number" ? row.order : fallback.order,
    image: mediaUrl(row.image) ?? fallback.image,
    alt: row.alt || fallback.alt,
    tagline: row.tagline || fallback.tagline,
    body: row.body || fallback.body,
    areaSqft: Number(row.areaSqft) || fallback.areaSqft,
    dimensions: row.dimensions || fallback.dimensions,
    materials: materials.length ? materials : fallback.materials,
    tags: tags.length ? tags : fallback.tags,
    planX: row.planX != null ? Number(row.planX) : fallback.planX,
    planY: row.planY != null ? Number(row.planY) : fallback.planY,
    projectSlug: row.projectSlug || fallback.projectSlug,
  };
}

export async function getSpaces(): Promise<Space[]> {
  const payload = await api<{ data: AnyRecord[] }>(
    "spaces?populate[image]=true&populate[materials]=true&sort=order:asc&pagination[pageSize]=50",
  );
  const rows = payload?.data;
  if (!rows?.length) return [...seedSpaces].sort((a, b) => a.order - b.order);
  return rows.map(mapSpace).sort((a, b) => a.order - b.order);
}

export async function getLuxeHome(): Promise<LuxeHomeContent> {
  const payload = await api<{ data: AnyRecord | null }>(
    `homepage?${buildPopulate(["visionImage", "flagshipHeading", "lifestyleHeading", "blueprintHeading", "visionPoints"], false)}`,
  );
  const data = payload?.data;
  if (!data) return seedLuxeHome;
  const merged = mergeFilled(seedLuxeHome, data);
  const visionPic = mapPicture(data.visionImage, hdPicture("archedLounge"));
  if (data.visionImage) {
    merged.visionImage = visionPic.src;
    merged.visionSrcSet = visionPic.srcSet;
    merged.visionAlt = visionPic.alt;
  }
  merged.flagshipHeading = mapHeading(seedLuxeHome.flagshipHeading, data.flagshipHeading);
  merged.lifestyleHeading = mapHeading(seedLuxeHome.lifestyleHeading, data.lifestyleHeading);
  merged.blueprintHeading = mapHeading(seedLuxeHome.blueprintHeading, data.blueprintHeading);
  const points = Array.isArray(data.visionPoints)
    ? data.visionPoints
        .filter((item: AnyRecord) => item?.value && item?.label)
        .map((item: AnyRecord) => ({ label: String(item.label), value: String(item.value) }))
    : [];
  merged.visionPoints = points.length ? points : seedLuxeHome.visionPoints;
  return merged;
}

/* ------------------------------------------------------------------------ */
/* Showcase redesign: cinema hero, disciplines, work rail, collage, stack   */
/* ------------------------------------------------------------------------ */

/** Builds a picture from a Strapi media field, with a srcset from its formats. */
function mapPicture(media: any, fallback: Picture, alt?: string): Picture {
  const src = mediaUrl(media);
  if (!src) return alt ? { ...fallback, alt } : fallback;
  const node = media?.url ? media : media?.data?.attributes ?? media?.data;
  const absolute = (url: string) => (url.startsWith("http") ? url : `${PUBLIC_STRAPI_URL}${url}`);
  const formats: AnyRecord = node?.formats ?? {};
  const candidates = Object.values(formats)
    .filter((format: any) => format?.url && format?.width)
    .map((format: any) => `${absolute(format.url)} ${format.width}w`);
  if (node?.width) candidates.push(`${src} ${node.width}w`);
  const width = Number(node?.width) || 0;
  const height = Number(node?.height) || 0;
  return {
    src,
    srcSet: candidates.length > 1 ? candidates.join(", ") : undefined,
    alt: alt || node?.alternativeText || fallback.alt,
    portrait: width && height ? height > width : fallback.portrait,
  };
}

function mapShowcaseItems(fallback: ShowcaseItem[], raw: unknown): ShowcaseItem[] {
  if (!Array.isArray(raw) || raw.length === 0) return fallback;
  const rows = raw.filter((row: AnyRecord) => row?.title);
  if (!rows.length) return fallback;
  return rows.map((row: AnyRecord, index: number) => {
    const base = fallback[index % fallback.length];
    return {
      title: row.title,
      place: row.place ?? "",
      category: row.category ?? base.category,
      year: row.year ?? "",
      area: row.area ?? "",
      href: row.href || base.href,
      picture: mapPicture(row.image, base.picture, row.alt),
    };
  });
}

function mapSpecs(raw: unknown): { label: string; value: string }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((spec: AnyRecord) => spec?.label && spec?.value)
    .map((spec: AnyRecord) => ({ label: String(spec.label), value: String(spec.value) }));
}

export async function getShowcase(): Promise<ShowcaseContent> {
  const params = new URLSearchParams();
  for (const key of ["disciplinesHeading", "workHeading", "buildHeading"]) params.append(`populate[${key}]`, "true");
  for (const key of ["heroSlides", "workItems", "sanctuaryTiles"]) params.append(`populate[${key}][populate][image]`, "true");
  params.append("populate[disciplines][populate][image]", "true");
  params.append("populate[disciplines][populate][insetImage]", "true");
  params.append("populate[buildSteps][populate][image]", "true");
  params.append("populate[buildSteps][populate][specs]", "true");
  const payload = await api<{ data: AnyRecord | null }>(`homepage?${params.toString()}`);
  const data = payload?.data;
  if (!data) return seedShowcase;

  const merged = mergeFilled(seedShowcase, data);
  merged.heroSlides = mapShowcaseItems(seedShowcase.heroSlides, data.heroSlides);
  merged.workItems = mapShowcaseItems(seedShowcase.workItems, data.workItems);
  merged.sanctuaryTiles = mapShowcaseItems(seedShowcase.sanctuaryTiles, data.sanctuaryTiles);
  merged.workCategories = mapStringList(seedShowcase.workCategories, data.workCategories);
  merged.disciplinesHeading = mapHeading(seedShowcase.disciplinesHeading, data.disciplinesHeading);
  merged.workHeading = mapHeading(seedShowcase.workHeading, data.workHeading);
  merged.buildHeading = mapHeading(seedShowcase.buildHeading, data.buildHeading);
  merged.disciplines = seedShowcase.disciplines;
  merged.buildSteps = seedShowcase.buildSteps;

  if (Array.isArray(data.disciplines) && data.disciplines.some((row: AnyRecord) => row?.title)) {
    merged.disciplines = data.disciplines
      .filter((row: AnyRecord) => row?.title)
      .map((row: AnyRecord, index: number) => {
        const base = seedShowcase.disciplines[index % seedShowcase.disciplines.length];
        const services = mapStringList([], row.services);
        return {
          number: row.number || String(index + 1).padStart(2, "0"),
          title: row.title,
          body: row.body || base.body,
          statValue: row.statValue ?? "",
          statLabel: row.statLabel ?? "",
          services: services.length ? services : base.services,
          linkLabel: row.linkLabel || `Explore ${String(row.title).toLowerCase()}`,
          linkHref: row.linkHref || base.linkHref,
          picture: mapPicture(row.image, base.picture),
          inset: mapPicture(row.insetImage, base.inset),
        };
      });
  }

  if (Array.isArray(data.buildSteps) && data.buildSteps.some((row: AnyRecord) => row?.title)) {
    merged.buildSteps = data.buildSteps
      .filter((row: AnyRecord) => row?.title)
      .map((row: AnyRecord, index: number) => {
        const base = seedShowcase.buildSteps[index % seedShowcase.buildSteps.length];
        const specs = mapSpecs(row.specs);
        return {
          title: row.title,
          body: row.body || base.body,
          weeks: row.weeks ?? "",
          specs: specs.length ? specs : base.specs,
          picture: mapPicture(row.image, base.picture),
        };
      });
  }
  return merged;
}

const PAGE_HERO_FALLBACK: Record<PageWithHero, HDKey> = {
  "about-page": "grandHall",
  "blog-page": "grandHall",
  "projects-page": "villaDusk",
  "services-page": "foundation",
  "contact-page": "masterGold",
};

export type PageWithHero = "about-page" | "blog-page" | "projects-page" | "services-page" | "contact-page";

/** Full-screen header photo for an inner page: the CMS upload, else bundled HD. */
export async function getPageHero(page: PageWithHero): Promise<Picture> {
  const fallback = hdPicture(PAGE_HERO_FALLBACK[page]);
  const payload = await api<{ data: AnyRecord | null }>(`${page}?populate[heroImage]=true`);
  return mapPicture(payload?.data?.heroImage, fallback);
}

const VALID_BLOG_CATEGORIES = new Set<BlogCategory>([
  "Construction",
  "Interiors",
  "Architecture",
  "Project Management",
  "Guides",
]);

function mapBlogPost(row: AnyRecord, index: number): BlogPost {
  const slug = row.slug ?? String(row.documentId ?? row.id ?? index);
  const fallback = seedBlogPosts.find((p) => p.slug === slug) ?? seedBlogPosts[index % seedBlogPosts.length];
  const coverPic = mapPicture(row.coverImage, {
    src: fallback.coverImage,
    alt: fallback.coverAlt,
    portrait: false,
  });
  const cat = String(row.category ?? "");
  return {
    slug,
    title: row.title ?? fallback.title,
    excerpt: row.excerpt ?? fallback.excerpt,
    content: row.content ?? fallback.content,
    coverImage: coverPic.src,
    coverAlt: coverPic.alt || row.title || fallback.coverAlt,
    category: VALID_BLOG_CATEGORIES.has(cat as BlogCategory) ? (cat as BlogCategory) : fallback.category,
    author: row.author ?? fallback.author,
    authorRole: row.authorRole ?? fallback.authorRole,
    readTime: row.readTime ?? fallback.readTime,
    publishedDate: row.publishedDate ?? fallback.publishedDate,
    featured: typeof row.featured === "boolean" ? row.featured : fallback.featured,
    order: typeof row.order === "number" ? row.order : fallback.order,
    seo: mapSeo(fallback.seo, row.seo),
  };
}

export async function getBlogPage(): Promise<BlogPageContent> {
  const query = buildPopulate([]);
  const payload = await api<{ data: AnyRecord | null }>(`blog-page?${query}`);
  const data = payload?.data;
  const merged = mergeFilled(seedBlogPage, data ?? null);
  merged.seo = mapSeo(seedBlogPage.seo, data?.seo);
  return merged;
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  const payload = await api<{ data: AnyRecord[] }>(
    "blog-posts?populate[coverImage]=true&populate[seo][populate][ogImage]=true&sort[0]=publishedDate:desc&sort[1]=order:asc",
  );
  const rows = payload?.data;
  if (!rows?.length) return [...seedBlogPosts].sort((a, b) => a.order - b.order);
  return rows.map(mapBlogPost);
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  const payload = await api<{ data: AnyRecord[] }>(
    `blog-posts?filters[slug][$eq]=${encodeURIComponent(slug)}&populate[coverImage]=true&populate[seo][populate][ogImage]=true`,
  );
  const row = payload?.data?.[0];
  if (row) return mapBlogPost(row, 0);
  return seedBlogPosts.find((post) => post.slug === slug) ?? null;
}
