"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import AccentText from "@/components/ui/AccentText";
import { hdPicture } from "@/lib/showcase";
import type { SectionHeading, SiteSettings } from "@/lib/types";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/useMedia";

const defaultHeading: SectionHeading = {
  eyebrow: "Start a project",
  title: "Let's build something that *lasts.*",
  body: "Tell us about your site, your budget and how you want to live. We'll tell you honestly what is possible.",
  linkLabel: "Book a consultation",
  linkHref: "/contact",
};

const FALLBACK = hdPicture("villaFront");

export default function CTASection({
  settings,
  heading = defaultHeading,
  image,
  srcSet,
}: {
  settings: SiteSettings;
  heading?: SectionHeading;
  image?: string;
  srcSet?: string;
}) {
  const copy = { ...defaultHeading, ...heading };
  const ref = useRef<HTMLElement | null>(null);
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });

  // A framed plate that opens out to the full screen as the section arrives.
  const inset = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const clipPath = useTransform(inset, (t) =>
    desktop ? `inset(${t * 12}% ${t * 18}% ${t * 12}% ${t * 18}% round ${t * 8}px)` : `inset(${t * 6}% ${t * 4}% round ${t * 6}px)`,
  );
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.18, 1]);
  const copyY = useTransform(scrollYProgress, [0.3, 1], [60, 0]);

  const src = image || FALLBACK.src;
  const set = image ? srcSet : FALLBACK.srcSet;
  const phoneHref = `tel:${settings.phone.replace(/\s+/g, "")}`;

  return (
    <section ref={ref} data-nav-theme="dark" className="relative bg-chocolate-deep text-ivory" aria-label={copy.eyebrow}>
      <div className="h-screen-d relative min-h-[640px] overflow-hidden">
        <motion.div className="absolute inset-0 overflow-hidden will-change-[clip-path]" style={{ clipPath }}>
          <motion.img
            src={src}
            srcSet={set}
            sizes="100vw"
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ scale: imgScale }}
          />
          <div className="absolute inset-0 bg-[#1B0D0C]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B0D0C] via-[#1B0D0C]/20 to-[#1B0D0C]/40" />
        </motion.div>

        <motion.div className="container-x relative flex h-full flex-col justify-end pb-10 pt-28 md:pb-14" style={{ y: copyY }}>
          <p className="spec-label text-gold">{copy.eyebrow}</p>
          <h2 className="mt-5 max-w-[14ch] font-display text-[clamp(2.8rem,1.2rem+6vw,8.5rem)] font-light leading-[0.92] tracking-[-0.035em]">
            <AccentText text={copy.title} />
          </h2>

          <div className="mt-10 grid gap-10 border-t border-ivory/20 pt-8 md:grid-cols-[1.2fr_1fr] md:items-end">
            <div>
              {copy.body ? <p className="max-w-md text-[15px] leading-relaxed text-ivory/80">{copy.body}</p> : null}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={copy.linkHref || "/contact"}
                  data-cursor="Book"
                  className="tap-44 inline-flex items-center gap-3 rounded-full bg-gold px-7 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-chocolate transition-colors hover:bg-gold-bright"
                >
                  {copy.linkLabel || "Book a consultation"} →
                </Link>
                <a
                  href={phoneHref}
                  className="tap-44 inline-flex items-center rounded-full border border-ivory/35 px-7 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-ivory backdrop-blur-sm transition-colors hover:border-gold hover:text-gold"
                >
                  {settings.phone}
                </a>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-6 text-sm">
              <div>
                <dt className="spec-label text-ivory/50">Studio</dt>
                <dd className="mt-2 leading-relaxed text-ivory/85">
                  {settings.address}
                  <br />
                  {settings.city}
                </dd>
              </div>
              <div>
                <dt className="spec-label text-ivory/50">Write to us</dt>
                <dd className="mt-2 leading-relaxed">
                  <a href={`mailto:${settings.email}`} className="text-ivory/85 underline-offset-4 hover:text-gold hover:underline">
                    {settings.email}
                  </a>
                  {settings.hours ? <span className="mt-1 block text-ivory/55">{settings.hours}</span> : null}
                </dd>
              </div>
            </dl>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
