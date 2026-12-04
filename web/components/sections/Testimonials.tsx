import Reveal from "@/components/ui/Reveal";
import type { SectionHeading, Testimonial } from "@/lib/types";

export default function Testimonials({
  heading,
  testimonials,
}: {
  heading: SectionHeading;
  testimonials: Testimonial[];
}) {
  return (
    <section className="border-y border-line bg-ivory py-20 md:py-28">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow">{heading.eyebrow}</p>
          <h2 className="mt-5 max-w-xl font-display text-4xl leading-[1.02] text-chocolate md:text-5xl">
            {heading.title}
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-px bg-line md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <Reveal key={testimonial.author} delay={index * 0.08}>
              <figure className="group relative flex h-full flex-col justify-between bg-ivory-soft p-7 transition-colors duration-500 hover:bg-ivory md:p-8">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-5 top-3 font-display text-6xl leading-none text-gold/15 transition-colors duration-500 group-hover:text-gold/30"
                >
                  ”
                </span>
                <div>
                  <div className="flex gap-1 text-gold" aria-label={`${testimonial.rating} out of 5`}>
                    {Array.from({ length: testimonial.rating }).map((_, star) => (
                      <span key={star}>★</span>
                    ))}
                  </div>
                  <blockquote className="mt-6 font-display text-2xl leading-[1.28] text-chocolate">
                    “{testimonial.quote}”
                  </blockquote>
                </div>
                <figcaption className="mt-8 border-t border-line pt-5 transition-colors duration-500 group-hover:border-gold/40">
                  <p className="text-sm font-medium text-chocolate">{testimonial.author}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-taupe">
                    {testimonial.role} · {testimonial.project}
                  </p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
