import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import type { Service } from "@/lib/types";

export default function ServicesSection({ services }: { services: Service[] }) {
  return (
    <section id="services" className="border-t border-line bg-ivory py-20 md:py-28">
      <div className="container-x">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <p className="eyebrow">What we do</p>
            <h2 className="mt-5 max-w-2xl font-display text-4xl leading-[1.02] text-chocolate md:text-5xl">
              One team, from first sketch to last switch plate.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Link
              href="/services"
              className="link-line text-[11px] uppercase tracking-[0.2em] text-taupe-deep hover:text-chocolate"
            >
              All services →
            </Link>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-px bg-line md:grid-cols-2">
          {services.map((service, index) => (
            <Reveal key={service.slug} delay={(index % 2) * 0.06}>
              <div className="group h-full bg-ivory p-7 transition-colors duration-500 hover:bg-ivory-soft md:p-10">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-gold-deep">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-taupe/60 transition-all duration-500 group-hover:translate-x-1 group-hover:text-gold-deep">
                    ↗
                  </span>
                </div>
                <h3 className="mt-8 font-display text-3xl text-chocolate">{service.title}</h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-taupe-deep">
                  {service.summary}
                </p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {service.deliverables.slice(0, 3).map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-olive/30 bg-olive/10 px-3 py-1 text-[9px] uppercase tracking-[0.14em] text-olive"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
