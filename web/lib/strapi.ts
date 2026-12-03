import {
  seedAbout,
  seedHome,
  seedProcess,
  seedProjects,
  seedServices,
  seedSettings,
  seedTestimonials,
} from "./seed";
import type {
  AboutContent,
  HomeContent,
  ProcessStep,
  Project,
  Service,
  SiteSettings,
  Testimonial,
} from "./types";

const STRAPI_URL = (process.env.STRAPI_URL ?? "http://localhost:1337").replace(/\/$/, "");
const STRAPI_TOKEN = process.env.STRAPI_TOKEN;

const revalidate = Number(process.env.STRAPI_REVALIDATE ?? 60);

async function api<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${STRAPI_URL}/api/${path}`, {
      headers: STRAPI_TOKEN ? { Authorization: `Bearer ${STRAPI_TOKEN}` } : {},
      next: { revalidate, tags: ["strapi"] },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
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
    if (value !== undefined && value !== null && value !== "") merged[key] = value;
  }
  return merged as T;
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
  const payload = await api<{ data: AnyRecord | null }>("site-setting?populate=*");
  return mergeFilled(seedSettings, payload?.data ?? null);
}

export async function getHomepage(): Promise<HomeContent> {
  const payload = await api<{ data: AnyRecord | null }>("homepage?populate=*");
  const data = payload?.data;
  const merged = mergeFilled(seedHome, data ?? null);
  if (Array.isArray(data?.stats) && data.stats.length) {
    merged.stats = data.stats.map((stat: AnyRecord) => ({
      value: stat.value ?? "",
      label: stat.label ?? "",
    }));
  }
  const heroPoster = mediaUrl(data?.heroPoster);
  const heroVideo = mediaUrl(data?.heroVideo);
  if (heroPoster) merged.heroPoster = heroPoster;
  if (heroVideo) merged.heroVideo = heroVideo;
  return merged;
}

export async function getAbout(): Promise<AboutContent> {
  const payload = await api<{ data: AnyRecord | null }>("about-page?populate=*");
  const data = payload?.data;
  const merged = mergeFilled(seedAbout, data ?? null);
  if (Array.isArray(data?.values) && data.values.length) merged.values = data.values;
  return merged;
}

export async function getProjects(): Promise<Project[]> {
  const payload = await api<{ data: AnyRecord[] }>("projects?populate=*&sort=order:asc");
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
    `projects?filters[slug][$eq]=${encodeURIComponent(slug)}&populate=*`,
  );
  const row = payload?.data?.[0];
  if (row) return mapProject(row, 0);
  return seedProjects.find((project) => project.slug === slug) ?? null;
}

export async function getServices(): Promise<Service[]> {
  const payload = await api<{ data: AnyRecord[] }>("services?populate=*&sort=order:asc");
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

export async function getTeam() {
  const payload = await api<{ data: AnyRecord[] }>("team-members?sort=order:asc");
  const rows = payload?.data;
  if (!rows?.length) return seedAbout.team;
  return rows.map((row, index) => ({
    name: row.name ?? seedAbout.team[index]?.name ?? "",
    role: row.role ?? seedAbout.team[index]?.role ?? "",
    bio: row.bio ?? seedAbout.team[index]?.bio ?? "",
  }));
}
