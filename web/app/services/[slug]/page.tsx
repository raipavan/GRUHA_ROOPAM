import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/ConnectedSeoHead";
import PageHeader from "@/components/PageHeader";
import CTASection from "@/components/sections/CTASection";
import ServiceGalleryCarousel, { type ServiceGalleryItem } from "@/components/services/ServiceGalleryCarousel";
import Reveal from "@/components/ui/Reveal";
import type { HDKey } from "@/lib/hdImages";
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import { buildPageJsonLd, buildPageMetadata } from "@/lib/seo";
import { hdPicture, type Picture } from "@/lib/showcase";
import { getHomepage, getService, getServices, getSiteSettings } from "@/lib/strapi";

export const revalidate = 15;

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [service, settings] = await Promise.all([getService(slug), getSiteSettings()]);
  if (!service) return { title: "Service not found" };
  return buildPageMetadata({
    seo: service.seo,
    settings,
    path: `/services/${service.slug}`,
    fallbackTitle: service.title,
    fallbackDescription: service.summary || service.description,
    fallbackImage: service.image,
  });
}

const SERVICE_WORK_REFS: Record<string, { key: HDKey; title: string; tag: string }[]> = {
  "interior-design-and-build": [
    { key: "grandHall", title: "Double-Height Marble Living Hall", tag: "Living" },
    { key: "loungeNoir", title: "Noir Stone & Teak Lounge", tag: "Lounge" },
    { key: "suiteTeak", title: "Vaulted Timber Master Suite", tag: "Master Suite" },
    { key: "doubleHeight", title: "Jayanagar Double-Height Salon", tag: "Salon" },
    { key: "mediaWall", title: "Custom Fluted Joinery Wall", tag: "Joinery" },
    { key: "archedLounge", title: "Arched Lime-Plaster Lounge", tag: "Finishing" },
    { key: "masterGold", title: "Champagne & Brass Bedroom", tag: "Styling" },
  ],
  interiors: [
    { key: "grandHall", title: "Double-Height Marble Living Hall", tag: "Living" },
    { key: "loungeNoir", title: "Noir Stone & Teak Lounge", tag: "Lounge" },
    { key: "suiteTeak", title: "Vaulted Timber Master Suite", tag: "Master Suite" },
    { key: "doubleHeight", title: "Jayanagar Double-Height Salon", tag: "Salon" },
    { key: "mediaWall", title: "Custom Fluted Joinery Wall", tag: "Joinery" },
    { key: "archedLounge", title: "Arched Lime-Plaster Lounge", tag: "Finishing" },
    { key: "masterGold", title: "Champagne & Brass Bedroom", tag: "Styling" },
  ],
  "construction-civil": [
    { key: "excavation", title: "Site Excavation & Setting Out", tag: "Stage 01" },
    { key: "foundation", title: "Isolated Footings & Plinth", tag: "Stage 02" },
    { key: "rebarCage", title: "Fe-550D Column Reinforcement", tag: "Stage 03" },
    { key: "slabRebar", title: "Monolithic Roof Slab Casting", tag: "Stage 04" },
    { key: "facadeDusk", title: "Board-Formed Concrete Shell", tag: "Envelope" },
    { key: "villaFront", title: "Natural Stone Elevation", tag: "Masonry" },
    { key: "villaDusk", title: "Completed Villa Handover", tag: "Turnkey" },
  ],
  construction: [
    { key: "excavation", title: "Site Excavation & Setting Out", tag: "Stage 01" },
    { key: "foundation", title: "Isolated Footings & Plinth", tag: "Stage 02" },
    { key: "rebarCage", title: "Fe-550D Column Reinforcement", tag: "Stage 03" },
    { key: "slabRebar", title: "Monolithic Roof Slab Casting", tag: "Stage 04" },
    { key: "facadeDusk", title: "Board-Formed Concrete Shell", tag: "Envelope" },
    { key: "villaFront", title: "Natural Stone Elevation", tag: "Masonry" },
    { key: "villaDusk", title: "Completed Villa Handover", tag: "Turnkey" },
  ],
  "project-management-consultancy": [
    { key: "foundation", title: "Foundation & BOQ Verification", tag: "Stage Audit" },
    { key: "rebarCage", title: "Structural Quality Inspection", tag: "QA / QC" },
    { key: "slabRebar", title: "Cube-Test & Pour Sign-Off", tag: "Testing" },
    { key: "facadeDusk", title: "Façade & Contractor Coordination", tag: "Sequencing" },
    { key: "livingStair", title: "Staircase & Finishing Supervision", tag: "Execution" },
    { key: "grandHall", title: "Stone & MEP Alignment", tag: "Fit-Out" },
    { key: "villaDusk", title: "Snag-Free Owner Handover", tag: "Completion" },
  ],
  "project-management": [
    { key: "foundation", title: "Foundation & BOQ Verification", tag: "Stage Audit" },
    { key: "rebarCage", title: "Structural Quality Inspection", tag: "QA / QC" },
    { key: "slabRebar", title: "Cube-Test & Pour Sign-Off", tag: "Testing" },
    { key: "facadeDusk", title: "Façade & Contractor Coordination", tag: "Sequencing" },
    { key: "livingStair", title: "Staircase & Finishing Supervision", tag: "Execution" },
    { key: "grandHall", title: "Stone & MEP Alignment", tag: "Fit-Out" },
    { key: "villaDusk", title: "Snag-Free Owner Handover", tag: "Completion" },
  ],
};

function buildGallery(slug: string, title: string, cmsGallery?: string[]): ServiceGalleryItem[] {
  const curated = SERVICE_WORK_REFS[slug] ?? [
    { key: "villaFront", title: `${title} — Exterior Elevation`, tag: "Architecture" },
    { key: "slabRebar", title: `${title} — Structural Execution`, tag: "Construction" },
    { key: "facadeDusk", title: `${title} — Material Detailing`, tag: "Façade" },
    { key: "grandHall", title: `${title} — Living Volume`, tag: "Spaces" },
    { key: "loungeNoir", title: `${title} — Bespoke Joinery`, tag: "Interiors" },
    { key: "livingStair", title: `${title} — Sculpted Circulation`, tag: "Detailing" },
    { key: "villaDusk", title: `${title} — Completed Residence`, tag: "Handover" },
  ];

  if (cmsGallery && cmsGallery.length > 0) {
    return cmsGallery.map((url, idx) => {
      const ref = curated[idx % curated.length];
      return {
        id: `${slug}-cms-${idx}`,
        title: `${title} · Reference ${String(idx + 1).padStart(2, "0")}`,
        tag: ref?.tag || "Work reference",
        src: url,
        srcSet: luxSrcSetFromUrl(url),
        alt: `${title} reference ${idx + 1}`,
      };
    });
  }

  return curated.map((entry, idx) => {
    const pic = hdPicture(entry.key);
    return {
      id: `${slug}-${entry.key}-${idx}`,
      title: entry.title,
      tag: entry.tag,
      src: pic.src,
      srcSet: pic.srcSet,
      alt: pic.alt,
    };
  });
}

function buildHeroPicture(slug: string, title: string, cmsImage: string | undefined, items: ServiceGalleryItem[]): Picture {
  if (cmsImage && cmsImage.startsWith("http")) {
    return { src: cmsImage, srcSet: luxSrcSetFromUrl(cmsImage), alt: title, portrait: false };
  }
  const ref = SERVICE_WORK_REFS[slug]?.[0];
  if (ref) return hdPicture(ref.key);
  const first = items[0];
  if (first) return { src: first.src, srcSet: first.srcSet, alt: first.alt, portrait: false };
  return hdPicture("villaFront");
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, allServices, settings, home] = await Promise.all([
    getService(slug),
    getServices(),
    getSiteSettings(),
    getHomepage(),
  ]);
  if (!service) notFound();

  const items = buildGallery(service.slug, service.title, service.gallery);
  const hero = buildHeroPicture(service.slug, service.title, service.image, items);
  const otherServices = allServices.filter((s) => s.slug !== service.slug).slice(0, 3);
  const jsonLd = buildPageJsonLd({
    seo: service.seo,
    settings,
    path: `/services/${service.slug}`,
    title: service.seo?.seoTitle || service.seo?.metaTitle || service.title,
    description: service.seo?.seoDescription || service.seo?.metaDescription || service.summary || service.description,
    image: hero.src,
    defaultSchemaType: "Service",
    service: { deliverables: service.deliverables },
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHeader
        eyebrow="Discipline"
        title={service.seo?.h1Heading || service.title}
        intro={service.summary}
        picture={hero}
        meta={[
          { label: "Work references", value: String(items.length).padStart(2, "0") },
          { label: "Deliverables", value: String(service.deliverables.length).padStart(2, "0") },
        ]}
      />

      <ServiceGalleryCarousel
        eyebrow={service.title}
        title="Work reference gallery."
        subtitle="Drag horizontally, scroll sideways, or click any frame to inspect our execution."
        watermark={service.title.split(" ")[0] || "Work"}
        items={items}
      />

      <section data-nav-theme="light" className="bg-ivory py-[clamp(4.5rem,9vw,8rem)] text-chocolate">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <Link href="/services" className="spec-label inline-flex items-center gap-2 text-olive transition-colors hover:text-gold-deep">
              ← All services
            </Link>
            <h2 className="mt-5 font-display text-[clamp(2rem,1.3rem+2vw,3.4rem)] font-light leading-[1.06] tracking-[-0.025em]">
              Scope &amp; deliverables
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-chocolate/75">{service.description}</p>
            <div className="mt-8">
              <Link
                href="/contact"
                className="tap-44 inline-flex items-center gap-3 rounded-full bg-chocolate px-7 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-gold hover:text-chocolate"
              >
                Discuss this service →
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-6 lg:col-start-7">
            <ul className="border-t border-chocolate/15">
              {service.deliverables.map((item, k) => (
                <li key={item} className="flex items-baseline gap-5 border-b border-chocolate/15 py-5 text-base">
                  <span className="spec-label text-gold-deep">{String(k + 1).padStart(2, "0")}</span>
                  <span className="font-display text-xl font-light">{item}</span>
                </li>
              ))}
            </ul>

            {otherServices.length > 0 ? (
              <div className="mt-12 border-t border-chocolate/15 pt-8">
                <p className="spec-label text-taupe">Explore other disciplines</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {otherServices.map((other) => (
                    <Link
                      key={other.slug}
                      href={`/services/${other.slug}`}
                      className="rounded-full border border-chocolate/20 px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-chocolate transition-colors hover:border-gold-deep hover:text-gold-deep"
                    >
                      {other.title} →
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </Reveal>
        </div>
      </section>

      <CTASection settings={settings} heading={home.ctaHeading} image={home.ctaImage} />
    </>
  );
}
