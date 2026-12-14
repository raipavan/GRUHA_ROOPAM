import type { Metadata } from "next";
import type { Faq, Seo, SeoSchemaType, SiteSettings } from "./types";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://griharoopam.com").replace(/\/$/, "");
export const DEFAULT_OG_IMAGE = "/images/villa-dusk.jpg";

/** Converts a relative site path into a full URL against `SITE_URL`. */
export function resolveAbsoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return SITE_URL;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return normalized === "/" ? SITE_URL : `${SITE_URL}${normalized}`;
}

/** Merges `focusKeyword` and comma/newline-separated `secondaryKeywords`, deduplicated case-insensitively. */
export function combineKeywords(seo?: Seo, fallbackKeywords?: string[]): string[] {
  const raw: string[] = [];
  if (seo?.focusKeyword) raw.push(seo.focusKeyword);
  if (seo?.secondaryKeywords) {
    raw.push(...seo.secondaryKeywords.split(/[,\n]+/));
  }

  const deduped: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const clean = item.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(clean);
    }
  }

  if (deduped.length > 0) return deduped;
  return fallbackKeywords ?? [];
}

/** Builds complete Next.js `Metadata` from a Strapi `shared.seo` component and site settings. */
export function buildPageMetadata({
  seo,
  settings,
  path,
  fallbackTitle,
  fallbackDescription,
  fallbackImage,
  fallbackOgType = "website",
  isHome = false,
}: {
  seo?: Seo;
  settings: SiteSettings;
  path: string;
  fallbackTitle: string;
  fallbackDescription?: string;
  fallbackImage?: string;
  fallbackOgType?: "website" | "article";
  isHome?: boolean;
}): Metadata {
  const rawTitle = seo?.seoTitle || seo?.metaTitle || fallbackTitle;
  const description =
    seo?.seoDescription ||
    seo?.metaDescription ||
    fallbackDescription ||
    settings.seo?.seoDescription ||
    settings.seo?.metaDescription ||
    settings.footerNote;

  const canonical = seo?.canonicalUrl ? resolveAbsoluteUrl(seo.canonicalUrl) : resolveAbsoluteUrl(path);
  const ogTitle = seo?.ogTitle || rawTitle;
  const ogDescription = seo?.ogDescription || description;
  const ogType = seo?.ogType || fallbackOgType;
  const ogImage = resolveAbsoluteUrl(
    seo?.ogImage || fallbackImage || settings.seo?.ogImage || DEFAULT_OG_IMAGE,
  );
  const twitterCard = seo?.twitterCard || "summary_large_image";
  const keywords = combineKeywords(seo, combineKeywords(settings.seo));

  return {
    title: isHome ? { absolute: rawTitle } : rawTitle,
    description,
    ...(keywords.length ? { keywords } : {}),
    alternates: { canonical },
    robots: {
      index: !seo?.noIndex,
      follow: !seo?.noFollow,
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      type: ogType,
      url: canonical,
      siteName: settings.brandName,
      images: [{ url: ogImage, alt: ogTitle }],
    },
    twitter: {
      card: twitterCard,
      title: ogTitle,
      description: ogDescription,
      images: [ogImage],
    },
  };
}

/** Builds site-wide Organization / ProfessionalService JSON-LD from SiteSettings. */
export function buildOrganizationJsonLd(
  settings: SiteSettings,
): Record<string, unknown> | Record<string, unknown>[] {
  if (settings.organizationSchemaJson) {
    return settings.organizationSchemaJson;
  }

  const sameAs = [settings.instagram, settings.whatsapp].filter(Boolean);
  const logo = settings.logo ? resolveAbsoluteUrl(settings.logo) : resolveAbsoluteUrl("/images/logo-gold.png");

  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "ProfessionalService"],
    "@id": `${SITE_URL}/#organization`,
    name: settings.brandName,
    description: settings.seo?.seoDescription || settings.seo?.metaDescription || settings.footerNote,
    url: SITE_URL,
    logo,
    image: resolveAbsoluteUrl(settings.seo?.ogImage || DEFAULT_OG_IMAGE),
    telephone: settings.phone,
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      postalCode: "560065",
      addressCountry: "IN",
    },
    openingHours: settings.hours,
    ...(sameAs.length ? { sameAs } : {}),
  };
}

function buildFaqEntity(faqs: Faq[]) {
  return faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  }));
}

function hasCustomSchema(value: unknown): value is Record<string, unknown> | Record<string, unknown>[] {
  if (!value || typeof value !== "object") return false;
  if (Array.isArray(value)) return value.length > 0;
  return Object.keys(value).length > 0;
}

/** Builds per-page JSON-LD schema markup, respecting `schemaType` and `customSchemaJson` overrides. */
export function buildPageJsonLd({
  seo,
  settings,
  path,
  title,
  description,
  image,
  defaultSchemaType,
  faqs,
  article,
  service,
  project,
}: {
  seo?: Seo;
  settings: SiteSettings;
  path: string;
  title: string;
  description: string;
  image?: string;
  defaultSchemaType: Exclude<SeoSchemaType, "Auto">;
  faqs?: Faq[];
  article?: { author: string; publishedDate: string; category?: string };
  service?: { deliverables?: string[] };
  project?: { location?: string; year?: string; category?: string };
}): Record<string, unknown> | Record<string, unknown>[] | null {
  if (seo?.schemaType === "None") return null;
  if (hasCustomSchema(seo?.customSchemaJson)) {
    return seo.customSchemaJson;
  }

  const effectiveType: Exclude<SeoSchemaType, "Auto" | "None"> =
    !seo?.schemaType || seo.schemaType === "Auto"
      ? (defaultSchemaType === "None" ? "WebPage" : defaultSchemaType)
      : seo.schemaType;

  const url = seo?.canonicalUrl ? resolveAbsoluteUrl(seo.canonicalUrl) : resolveAbsoluteUrl(path);
  const resolvedImage = resolveAbsoluteUrl(image || seo?.ogImage || settings.seo?.ogImage || DEFAULT_OG_IMAGE);
  const resolvedTitle = seo?.seoTitle || seo?.metaTitle || title;
  const resolvedDescription = seo?.seoDescription || seo?.metaDescription || description;

  let primary: Record<string, unknown>;

  switch (effectiveType) {
    case "LocalBusiness":
    case "ProfessionalService":
      primary = {
        "@context": "https://schema.org",
        "@type": effectiveType,
        "@id": `${url}#schema`,
        name: settings.brandName,
        url,
        description: resolvedDescription,
        image: resolvedImage,
        telephone: settings.phone,
        email: settings.email,
        address: {
          "@type": "PostalAddress",
          streetAddress: settings.address,
          addressLocality: "Bengaluru",
          addressRegion: "Karnataka",
          postalCode: "560065",
          addressCountry: "IN",
        },
        openingHours: settings.hours,
      };
      break;

    case "Service":
      primary = {
        "@context": "https://schema.org",
        "@type": "Service",
        name: resolvedTitle,
        description: resolvedDescription,
        url,
        image: resolvedImage,
        provider: {
          "@id": `${SITE_URL}/#organization`,
          "@type": "Organization",
          name: settings.brandName,
        },
        areaServed: "Bengaluru",
        ...(service?.deliverables?.length
          ? {
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: `${resolvedTitle} Deliverables`,
                itemListElement: service.deliverables.map((item) => ({
                  "@type": "Offer",
                  itemOffered: { "@type": "Service", name: item },
                })),
              },
            }
          : {}),
      };
      break;

    case "Article":
    case "BlogPosting":
    case "NewsArticle":
      primary = {
        "@context": "https://schema.org",
        "@type": effectiveType,
        headline: resolvedTitle,
        description: resolvedDescription,
        url,
        image: resolvedImage,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        ...(article?.publishedDate ? { datePublished: article.publishedDate } : {}),
        ...(article?.category ? { articleSection: article.category } : {}),
        author: {
          "@type": "Person",
          name: article?.author || settings.brandName,
        },
        publisher: {
          "@id": `${SITE_URL}/#organization`,
          "@type": "Organization",
          name: settings.brandName,
          logo: {
            "@type": "ImageObject",
            url: settings.logo ? resolveAbsoluteUrl(settings.logo) : resolveAbsoluteUrl("/images/logo-gold.png"),
          },
        },
      };
      break;

    case "FAQPage":
      primary = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs?.length ? buildFaqEntity(faqs) : [],
      };
      break;

    case "CreativeWork":
    case "CaseStudy":
      primary = {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        ...(effectiveType === "CaseStudy" ? { additionalType: "https://schema.org/CaseStudy" } : {}),
        name: resolvedTitle,
        description: resolvedDescription,
        url,
        image: resolvedImage,
        creator: {
          "@id": `${SITE_URL}/#organization`,
          "@type": "Organization",
          name: settings.brandName,
        },
        ...(project?.location ? { locationCreated: { "@type": "Place", name: project.location } } : {}),
        ...(project?.year ? { dateCreated: project.year } : {}),
        ...(project?.category ? { genre: project.category } : {}),
      };
      break;

    case "WebPage":
    default:
      primary = {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: resolvedTitle,
        description: resolvedDescription,
        url,
        image: resolvedImage,
        isPartOf: { "@id": `${SITE_URL}/#organization` },
      };
      break;
  }

  if (path === "/" && faqs?.length && effectiveType !== "FAQPage") {
    return [
      primary,
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: buildFaqEntity(faqs),
      },
    ];
  }

  return primary;
}
