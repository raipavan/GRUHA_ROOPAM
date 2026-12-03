import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import CTA from "@/components/sections/CTASection";
import ProcessSection from "@/components/sections/ProcessSection";
import { getProcess, getServices, getSiteSettings } from "@/lib/strapi";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Services",
  description:
    "Architecture, structural construction, interior design, turnkey execution and project management — delivered by one team.",
};

export default async function ServicesPage() {
  const [services, process, settings] = await Promise.all([
    getServices(),
    getProcess(),
    getSiteSettings(),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="What we do"
        title="One team, from first sketch to last switch plate."
        intro="Most projects fail in the gaps between architect, contractor and interior designer. We removed the gaps by keeping all three under one roof."
      />

      <section className="bg-ivory py-16 md:py-24">
        <div className="container-x space-y-20 md:space-y-28">
          {services.map((service, index) => (
            <div
              key={service.slug}
              className={`grid items-center gap-10 md:grid-cols-12 ${
                index % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""
              }`}
            >
              <div className="md:col-span-6">
                <div className="relative overflow-hidden bg-sand/40">
                  <img
                    src={service.image}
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

      <ProcessSection steps={process} />

      <section className="border-t border-line bg-ivory py-16">
        <div className="container-x flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <p className="max-w-xl font-display text-3xl leading-tight text-chocolate">
            Not sure which service you need? Start with a conversation.
          </p>
          <Link href="/contact" className="btn-solid">
            Talk to the studio
          </Link>
        </div>
      </section>

      <CTA settings={settings} />
    </>
  );
}
