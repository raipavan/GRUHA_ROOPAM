import Reveal from "@/components/ui/Reveal";
import type { ProcessStep } from "@/lib/types";

export default function ProcessSection({ steps }: { steps: ProcessStep[] }) {
  return (
    <section className="border-t border-chocolate/15 bg-sand py-20 md:py-28">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow">How it works</p>
          <h2 className="mt-5 max-w-2xl font-display text-4xl leading-[1.02] text-chocolate md:text-5xl">
            A process you can actually follow.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-10 md:grid-cols-5 md:gap-6">
          {steps.map((step, index) => (
            <Reveal key={step.number} delay={index * 0.07}>
              <div className="border-t border-chocolate/20 pt-6">
                <div className="flex items-center justify-between">
                  <span className="font-display text-3xl text-chocolate">{step.number}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-olive" />
                </div>
                <h3 className="mt-6 text-lg font-medium tracking-wide text-chocolate">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-chocolate/80">{step.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
