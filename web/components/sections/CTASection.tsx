import Link from "next/link";
import ParallaxMedia from "@/components/ui/ParallaxMedia";
import Reveal from "@/components/ui/Reveal";
import { LUX, LUX_SIZES, luxSrc, luxSrcSet } from "@/lib/luxImages";
import type { SectionHeading, SiteSettings } from "@/lib/types";

const defaultHeading: SectionHeading = {
  eyebrow: "Start a project",
  title: "Let's build something that lasts.",
  body: "Tell us about your site, your budget and how you want to live. We'll tell you honestly what is possible.",
  linkLabel: "Book a consultation",
  linkHref: "/contact",
};

export default function CTASection({
  settings,
  heading = defaultHeading,
  image,
}: {
  settings: SiteSettings;
  heading?: SectionHeading;
  image?: string;
}) {
  const copy = { ...defaultHeading, ...heading };

  return (
    <section className="relative overflow-hidden bg-chocolate">
      {image ? (
        <img
          src={image}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <ParallaxMedia
          src={luxSrc("home1")}
          srcSet={luxSrcSet("home1")}
          sizes={LUX_SIZES.hero}
          alt={LUX.home1.alt}
          width={LUX.home1.width}
          height={LUX.home1.height}
          className="absolute inset-0"
          amount={42}
          scale={1.14}
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-chocolate/62" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-chocolate via-chocolate/10 to-chocolate/20" />

      <div className="container-x relative flex flex-col items-center py-28 text-center md:py-36">
        <Reveal>
          <p className="eyebrow-light">{copy.eyebrow}</p>
          <h2 className="mt-6 max-w-3xl font-display text-5xl leading-[0.98] text-ivory [text-shadow:0_2px_22px_rgba(20,9,8,0.5)] md:text-7xl">
            {copy.title}
          </h2>
        </Reveal>
        {copy.body ? (
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-lg text-sm leading-relaxed text-ivory/90 [text-shadow:0_1px_10px_rgba(20,9,8,0.55)] md:text-base">
              {copy.body}
            </p>
          </Reveal>
        ) : null}
        <Reveal delay={0.2}>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href={copy.linkHref || "/contact"} className="btn-solid-light">
              {copy.linkLabel || "Book a consultation"}
            </Link>
            <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="btn-ghost-light">
              {settings.phone}
            </a>
          </div>
        </Reveal>
        <p className="mt-8 text-[10px] uppercase tracking-[0.18em] text-ivory/65">
          {settings.address} · {settings.city}
        </p>
      </div>
    </section>
  );
}
