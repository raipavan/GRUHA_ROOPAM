import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import { LUX, LUX_SIZES, luxSrc, luxSrcSet, type LuxKey } from "@/lib/luxImages";
import type { SectionHeading, Service } from "@/lib/types";

/**
 * Each service gets a lead image. Slugs come from the CMS, so unknown slugs
 * fall back to a stable pick by position rather than an empty card.
 */
const SERVICE_IMAGE: Record<string, LuxKey> = {
  architecture: "home2",
  construction: "interior1",
  interiors: "interior3",
  turnkey: "interior5",
  renovation: "interior6",
  "project-management": "interior2",
  "interior-design-and-build": "interior3",
  "construction-civil": "interior1",
  "project-management-consultancy": "interior2",
};

const FALLBACK_ORDER: LuxKey[] = [
  "home2",
  "interior1",
  "interior3",
  "interior5",
  "interior6",
  "interior2",
];

export default function ServicesSection({
  heading,
  services,
}: {
  heading: SectionHeading;
  services: Service[];
}) {
  const featured = services.slice(0, 3);
  const rest = services.slice(3);

  return (
    <section id="services" className="border-t border-line bg-ivory py-20 md:py-28">
      <div className="container-x">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <p className="eyebrow">{heading.eyebrow}</p>
            <h2 className="mt-5 max-w-2xl font-display text-4xl leading-[1.02] text-chocolate md:text-5xl">
              {heading.title}
            </h2>
          </Reveal>
          {heading.linkLabel ? (
            <Reveal delay={0.1}>
              <Link
                href={heading.linkHref || "/services"}
                className="link-line text-[11px] uppercase tracking-[0.2em] text-taupe-deep hover:text-chocolate"
              >
                {heading.linkLabel}
              </Link>
            </Reveal>
          ) : null}
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3 md:gap-6">
          {featured.map((service, index) => {
            const key = SERVICE_IMAGE[service.slug] ?? FALLBACK_ORDER[index % FALLBACK_ORDER.length];
            const image = LUX[key];
            const hasCmsImage = Boolean(service.image);

            return (
              <Reveal key={service.slug} delay={index * 0.07}>
                <Link
                  href={`/services#${service.slug}`}
                  className="group relative block overflow-hidden bg-chocolate transition-shadow duration-500 hover:shadow-[0_26px_60px_rgba(64,34,32,0.22)]"
                >
                  <img
                    src={service.image ?? luxSrc(key)}
                    srcSet={hasCmsImage ? undefined : luxSrcSet(key)}
                    sizes={LUX_SIZES.third}
                    alt={hasCmsImage ? `${service.title} — Griha Roopam` : image.alt}
                    width={hasCmsImage ? undefined : image.width}
                    height={hasCmsImage ? undefined : image.height}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(20,9,8,0.96)_0%,rgba(20,9,8,0.74)_38%,rgba(20,9,8,0.16)_68%,transparent_100%)] transition-opacity duration-500 group-hover:opacity-95" />
                  <span className="absolute left-4 top-4 rounded-full border border-gold/45 bg-[#1B0D0C]/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-bright backdrop-blur-sm transition-colors duration-500 group-hover:border-gold group-hover:bg-gold/20">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute right-5 top-4 text-lg text-ivory/80 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-gold-bright"
                  >
                    ↗
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-5 transition-transform duration-500 ease-out group-hover:-translate-y-1 md:p-6">
                    <h3 className="font-display text-2xl leading-tight text-ivory md:text-[1.7rem]">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-ivory/85">
                      {service.summary}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-bright">
                      Explore
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-500 group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>

        {rest.length > 0 ? (
          <div className="mt-6 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((service, index) => (
              <Reveal key={service.slug} delay={index * 0.05}>
                <Link
                  href={`/services#${service.slug}`}
                  className="group flex h-full flex-col justify-between gap-5 bg-ivory p-6 transition-colors duration-500 hover:bg-ivory-soft md:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-xl text-chocolate">{service.title}</h3>
                    <span
                      aria-hidden="true"
                      className="text-taupe/70 transition-all duration-500 group-hover:translate-x-1 group-hover:text-gold-deep"
                    >
                      ↗
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-taupe-deep">{service.summary}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
