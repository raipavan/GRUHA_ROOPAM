import Reveal from "@/components/ui/Reveal";
import type { NumberedItem, SectionHeading } from "@/lib/types";

export default function CraftSection({
  heading,
  tagline,
  items,
}: {
  heading: SectionHeading;
  tagline: string;
  items: NumberedItem[];
}) {
  return (
    <section className="border-t border-line bg-ivory-soft py-20 md:py-28">
      <div className="container-x grid gap-12 md:grid-cols-12 md:gap-16">
        <div className="md:col-span-5">
          <Reveal>
            <p className="eyebrow">{heading.eyebrow}</p>
            <h2 className="mt-5 max-w-md font-display text-4xl leading-[1.02] text-chocolate md:text-5xl">
              {heading.title}
            </h2>
            {heading.body ? (
              <p className="mt-6 max-w-sm text-sm leading-relaxed text-taupe-deep md:text-base">
                {heading.body}
              </p>
            ) : null}
          </Reveal>
          {tagline ? (
            <Reveal delay={0.12}>
              <div className="mt-10 hidden items-center gap-3 md:flex">
                <span className="h-px w-16 bg-gold" />
                <span className="text-[10px] uppercase tracking-[0.2em] text-taupe">
                  {tagline}
                </span>
              </div>
            </Reveal>
          ) : null}
        </div>

        <div className="md:col-span-7">
          <div className="border-b border-line">
            {items.map((detail, index) => (
              <Reveal key={`${detail.number}-${index}`} delay={index * 0.06}>
                <div className="group grid gap-3 border-t border-line py-6 sm:grid-cols-[3rem_1fr] sm:gap-6">
                  <span className="font-display text-2xl text-gold-deep/80 transition-colors duration-500 group-hover:text-gold-deep">
                    {detail.number}
                  </span>
                  <div>
                    <h3 className="text-lg font-medium tracking-wide text-chocolate">
                      {detail.title}
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-taupe-deep">
                      {detail.body}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
