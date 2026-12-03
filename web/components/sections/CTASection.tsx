import Link from "next/link";
import { IMG } from "@/lib/seed";
import type { SiteSettings } from "@/lib/types";

export default function CTASection({ settings }: { settings: SiteSettings }) {
  return (
    <section className="relative overflow-hidden bg-chocolate">
      <img
        src={IMG.villa2}
        alt="A completed contemporary residence"
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-chocolate/80" />
      <div className="absolute inset-0 bg-gradient-to-t from-chocolate via-chocolate/25 to-chocolate/45" />

      <div className="container-x relative flex flex-col items-center py-28 text-center md:py-36">
        <p className="eyebrow-light">Start a project</p>
        <h2 className="mt-6 max-w-3xl font-display text-5xl leading-[0.98] text-ivory md:text-7xl">
          Let&apos;s build something that lasts.
        </h2>
        <p className="mt-6 max-w-lg text-sm leading-relaxed text-ivory/80 md:text-base">
          Tell us about your site, your budget and how you want to live. We&apos;ll tell you honestly
          what is possible.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link href="/contact" className="btn-solid-light">
            Book a consultation
          </Link>
          <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="btn-ghost-light">
            {settings.phone}
          </a>
        </div>
        <p className="mt-8 text-[10px] uppercase tracking-[0.18em] text-ivory/65">
          {settings.address} · {settings.city}
        </p>
      </div>
    </section>
  );
}
