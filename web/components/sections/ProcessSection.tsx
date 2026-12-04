import Reveal from "@/components/ui/Reveal";
import type { ProcessStep, SectionHeading } from "@/lib/types";

export default function ProcessSection({
  heading,
  steps,
}: {
  heading: SectionHeading;
  steps: ProcessStep[];
}) {
  return (
    <section className="border-t border-chocolate/15 bg-sand py-20 md:py-28">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow">{heading.eyebrow}</p>
          <h2 className="mt-5 max-w-2xl font-display text-4xl leading-[1.02] text-chocolate md:text-5xl">
            {heading.title}
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-10 md:grid-cols-5 md:gap-6">
          {steps.map((step, index) => (
            <Reveal key={step.number} delay={index * 0.07}>
              <div className="group border-t border-chocolate/20 pt-6">
                <div className="flex items-center justify-between">
                  <span className="font-display text-3xl text-chocolate transition-transform duration-500 group-hover:-translate-y-0.5">
                    {step.number}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-olive transition-all duration-500 group-hover:scale-150 group-hover:bg-gold" />
                </div>
                <h3 className="mt-6 text-lg font-medium tracking-wide text-chocolate">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-chocolate/80">{step.description}</p>
                <span className="mt-5 block h-px w-8 origin-left bg-chocolate/25 transition-transform duration-500 group-hover:scale-x-[2.6] group-hover:bg-gold" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
