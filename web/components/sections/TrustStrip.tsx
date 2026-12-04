import type { ReactNode } from "react";
import Reveal from "@/components/ui/Reveal";
import type { Feature, FeatureIcon } from "@/lib/types";

const ICONS: Record<FeatureIcon, ReactNode> = {
  pricing: (
    <path
      d="M6 3.5h9l3 3v14H6zM9 8h6M9 12h6M9 16h4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  quality: (
    <path
      d="M12 3.5 19 6v5.5c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6zM9 12l2.2 2.2L15.5 10"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  schedule: (
    <path
      d="M4.5 6.5h15v13h-15zM8 3.5v5M16 3.5v5M4.5 11h15M9 14.5l2 2 3.5-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  team: (
    <path
      d="M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM16.5 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3.5 20c0-2.8 2.2-5 5-5s5 2.2 5 5M13.5 15.4c2.3.3 4 2.2 4 4.6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
};

export default function TrustStrip({ points }: { points: Feature[] }) {
  if (!points.length) return null;

  return (
    <section aria-label="How we work" className="border-y border-line bg-ivory-soft">
      <div className="container-x grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6 lg:py-12">
        {points.map((point, index) => (
          <Reveal key={`${point.title}-${index}`} delay={index * 0.06}>
            <div className="group flex items-start gap-4">
              <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/40 bg-ivory text-gold-deep transition-all duration-500 group-hover:-translate-y-1 group-hover:border-gold group-hover:bg-gold/12">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
                  {ICONS[point.icon] ?? ICONS.pricing}
                </svg>
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-chocolate">
                  {point.title}
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-taupe-deep">{point.body}</p>
                <span className="mt-3 block h-px w-6 origin-left bg-gold/50 transition-transform duration-500 group-hover:scale-x-[2.4]" />
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
