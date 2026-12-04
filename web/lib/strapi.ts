import {
  seedAbout,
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
  Service,
  ServicesPageContent,
  SiteSettings,
  TeamMember,
  Testimonial,
} from "./types";

const STRAPI_URL = (process.env.STRAPI_URL ?? "http://localhost:1337").replace(/\/$/, "");
const STRAPI_TOKEN = process.env.STRAPI_TOKEN;
const STRICT = process.env.STRAPI_REQUIRED === "true";

const revalidate = Number(process.env.STRAPI_REVALIDATE ?? 60);

async function api<T>(path: string): Promise<T | null> {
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
  return url.startsWith("http") ? url : `${STRAPI_URL}${url}`;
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

function mapSeo(fallback: Seo | undefined, raw: AnyRecord | null | undefined): Seo | undefined {
  if (!raw || typeof raw !== "object") return fallback;
  const base: Seo = {
    metaTitle: fallback?.metaTitle ?? "",
    metaDescription: fallback?.metaDescription ?? "",
    ogImage: fallback?.ogImage,
  };
  const merged = mergeFilled(base, raw);
  const og = mediaUrl(raw.ogImage);
  merged.ogImage = og ?? fallback?.ogImage;
  return merged;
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
  };
}

function mapService(row: AnyRecord, index: number): Service {
  const slug = row.slug ?? String(row.documentId ?? row.id ?? index);
  const fallback = seedServices.find((service) => service.slug === slug) ?? seedServices[index % seedServices.length];
  return {
    slug,
    title: row.title ?? fallback.title,
    summary: row.summary ?? fallback.summary,
    description: row.description ?? fallback.description,
    deliverables: Array.isArray(row.deliverables) ? row.deliverables : fallback.deliverables,
    image: mediaUrl(row.image) ?? fallback.image,
    order: row.order ?? fallback.order,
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
  const query = buildPopulate(["logo", "navLinks", "footerExploreLinks"]);
  const payload = await api<{ data: AnyRecord | null }>(`site-setting?${query}`);
  const data = payload?.data;
  const merged = mergeFilled(seedSettings, data ?? null);
  const logo = mediaUrl(data?.logo);
  if (logo) merged.logo = logo;
  merged.navLinks = mapLinks(seedSettings.navLinks, data?.navLinks);
  merged.footerExploreLinks = mapLinks(seedSettings.footerExploreLinks, data?.footerExploreLinks);
  merged.footerServices = mapStringList(seedSettings.footerServices, data?.footerServices);
  merged.footerHeadings = mergeFilled(seedSettings.footerHeadings, data?.footerHeadings);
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
  const payload = await api<{ data: AnyRecord[] }>("projects?populate[cover]=true&populate[gallery]=true&sort=order:asc");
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
    `projects?filters[slug][$eq]=${encodeURIComponent(slug)}&populate[cover]=true&populate[gallery]=true`,
  );
  const row = payload?.data?.[0];
  if (row) return mapProject(row, 0);
  return seedProjects.find((project) => project.slug === slug) ?? null;
}

export async function getServices(): Promise<Service[]> {
  const payload = await api<{ data: AnyRecord[] }>("services?populate[image]=true&sort=order:asc");
  const rows = payload?.data;
  if (!rows?.length) return [...seedServices].sort((a, b) => a.order - b.order);
  return rows.map(mapService);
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
