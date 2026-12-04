import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import CTA from "@/components/sections/CTASection";
import ProcessSection from "@/components/sections/ProcessSection";
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import { getHomepage, getProcess, getServices, getServicesPage, getSiteSettings } from "@/lib/strapi";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getServicesPage();
  const title = page.seo?.metaTitle || "Services";
  const description =
    page.seo?.metaDescription ||
    "Architecture, structural construction, interior design, turnkey execution and project management — delivered by one team.";
  const ogImage = page.seo?.ogImage;
  return {
    title,
    description,
    ...(ogImage ? { openGraph: { title, description, images: [{ url: ogImage }] } } : {}),
  };
}

export default async function ServicesPage() {
  const [page, services, process, settings, home] = await Promise.all([
    getServicesPage(),
    getServices(),
    getProcess(),
    getSiteSettings(),
    getHomepage(),
  ]);

  return (
    <>
      <PageHeader eyebrow={page.eyebrow} title={page.title} intro={page.intro} />

      <section className="bg-ivory py-16 md:py-24">
        <div className="container-x space-y-20 md:space-y-28">
          {services.map((service, index) => (
            <div
              key={service.slug}
              id={service.slug}
              className={`grid scroll-mt-28 items-center gap-10 md:grid-cols-12 ${
                index % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""
              }`}
            >
              <div className="md:col-span-6">
                <div className="relative overflow-hidden bg-sand/40">
                  <img
                    src={service.image}
                    srcSet={luxSrcSetFromUrl(service.image ?? "")}
                    sizes="(min-width: 768px) 46vw, 92vw"
                    alt={service.title}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-chocolate-deep/40 to-transparent" />
                  <span className="absolute left-4 top-4 text-[10px] uppercase tracking-[0.2em] text-ivory/90">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
              </div>
              <div className="md:col-span-5 md:col-start-8">
                <p className="eyebrow">{service.title}</p>
                <h2 className="mt-4 font-display text-4xl leading-[1.05] text-chocolate md:text-5xl">
                  {service.summary}
                </h2>
                <p className="mt-5 text-sm leading-relaxed text-taupe-deep md:text-base">
                  {service.description}
                </p>
                <ul className="mt-7 grid grid-cols-2 gap-x-6 gap-y-2">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-taupe-deep">
                      <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-olive" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ProcessSection heading={home.processHeading} steps={process} />

      <section className="border-t border-line bg-ivory py-16">
        <div className="container-x flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <p className="max-w-xl font-display text-3xl leading-tight text-chocolate">
            {page.bandTitle}
          </p>
          <Link href={page.bandButtonHref || "/contact"} className="btn-solid">
            {page.bandButtonLabel}
          </Link>
        </div>
      </section>

      <CTA settings={settings} heading={home.ctaHeading} image={home.ctaImage} />
    </>
  );
}
