import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/ConnectedSeoHead";
import PageHeader from "@/components/PageHeader";
import CTA from "@/components/sections/CTASection";
import Disciplines from "@/components/sections/Disciplines";
import ProcessStack from "@/components/sections/ProcessStack";
import Reveal from "@/components/ui/Reveal";
import type { HDKey } from "@/lib/hdImages";
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import { buildPageJsonLd, buildPageMetadata } from "@/lib/seo";
import { hdPicture, type Picture } from "@/lib/showcase";
import { getHomepage, getPageHero, getServices, getServicesPage, getShowcase, getSiteSettings } from "@/lib/strapi";

export const revalidate = 15;

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([getServicesPage(), getSiteSettings()]);
  return buildPageMetadata({
    seo: page.seo,
    settings,
    path: "/services",
    fallbackTitle: "Services",
    fallbackDescription:
      "Architecture, structural construction, interior design, turnkey execution and project management — delivered by one team.",
  });
}

// HD photography per service until an editor uploads one in the CMS.
const SERVICE_PHOTO: Record<string, HDKey> = {
  architecture: "villaFront",
  construction: "slabRebar",
  interiors: "loungeNoir",
  turnkey: "villaDusk",
  renovation: "livingStair",
  "project-management": "rebarCage",
};
const ROTATION: HDKey[] = ["villaFront", "slabRebar", "loungeNoir", "villaDusk", "livingStair", "rebarCage"];

function servicePicture(slug: string, image: string | undefined, index: number, title: string): Picture {
  if (image && image.startsWith("http")) {
    return { src: image, srcSet: luxSrcSetFromUrl(image), alt: title, portrait: false };
  }
  return hdPicture(SERVICE_PHOTO[slug] ?? ROTATION[index % ROTATION.length]);
}

export default async function ServicesPage() {
  const [page, services, settings, home, showcase, hero] = await Promise.all([
    getServicesPage(),
    getServices(),
    getSiteSettings(),
    getHomepage(),
    getShowcase(),
    getPageHero("services-page"),
  ]);

  const jsonLd = buildPageJsonLd({
    seo: page.seo,
    settings,
    path: "/services",
    title: page.seo?.seoTitle || page.seo?.metaTitle || "Services",
    description: page.seo?.seoDescription || page.seo?.metaDescription || page.intro,
    image: hero.src,
    defaultSchemaType: "ProfessionalService",
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHeader
        eyebrow={page.eyebrow}
        title={page.seo?.h1Heading || page.title}
        intro={page.intro}
        picture={hero}
        meta={[{ label: "Disciplines", value: String(services.length).padStart(2, "0") }, { label: "Contracts", value: "One" }]}
      />

      <Disciplines heading={showcase.disciplinesHeading} crafts={showcase.disciplines} />

      {/* every service, as a chapter */}
      <section data-nav-theme="light" className="bg-ivory pb-[clamp(5rem,10vw,9rem)] pt-[clamp(3rem,6vw,5rem)] text-chocolate">
        <div className="container-x">
          {services.map((service, index) => {
            const picture = servicePicture(service.slug, service.image, index, service.title);
            const flip = index % 2 === 1;
            return (
              <article
                key={service.slug}
                id={service.slug}
                className="grid scroll-mt-28 items-center gap-10 border-t border-chocolate/15 py-14 md:py-20 lg:grid-cols-12 lg:gap-16"
              >
                <Reveal className={`lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
                  <figure className="group relative overflow-hidden rounded-[3px] bg-chocolate">
                    <img
                      src={picture.src}
                      srcSet={picture.srcSet}
                      sizes="(min-width: 1024px) 56vw, 92vw"
                      alt={picture.alt}
                      loading="lazy"
                      className="aspect-[16/11] w-full object-cover transition-transform duration-[1.8s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.05]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1B0D0C]/55 via-transparent to-transparent" />
                    <span className="absolute bottom-5 left-6 font-display text-[clamp(3rem,6vw,6rem)] font-light leading-none text-ivory/90">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </figure>
                </Reveal>
                <Reveal delay={0.1} className={`lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
                  <p className="spec-label text-olive">{service.title}</p>
                  <h2 className="mt-5 font-display text-[clamp(2rem,1.3rem+2.2vw,3.6rem)] font-light leading-[1.04] tracking-[-0.025em]">
                    {service.summary}
                  </h2>
                  <p className="mt-6 text-[15px] leading-relaxed text-chocolate/70">{service.description}</p>
                  <ul className="mt-8 border-t border-chocolate/15">
                    {service.deliverables.map((item, k) => (
                      <li key={item} className="flex items-baseline gap-4 border-b border-chocolate/10 py-3 text-sm">
                        <span className="spec-label text-gold-deep">{String(k + 1).padStart(2, "0")}</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </article>
            );
          })}
        </div>
      </section>

      <ProcessStack heading={showcase.buildHeading} steps={showcase.buildSteps} />

      {/* band */}
      <section data-nav-theme="light" className="bg-sand py-16 text-chocolate md:py-20">
        <div className="container-x flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <p className="max-w-2xl font-display text-[clamp(1.8rem,1.2rem+1.8vw,3rem)] font-light leading-[1.08] tracking-[-0.02em]">
            {page.bandTitle}
          </p>
          <Link
            href={page.bandButtonHref || "/contact"}
            className="tap-44 inline-flex shrink-0 items-center gap-3 rounded-full bg-chocolate px-7 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-gold hover:text-chocolate"
          >
            {page.bandButtonLabel} →
          </Link>
        </div>
      </section>

      <CTA settings={settings} heading={home.ctaHeading} image={home.ctaImage} />
    </>
  );
}
