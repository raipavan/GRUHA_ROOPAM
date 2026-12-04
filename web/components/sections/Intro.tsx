import CountUp from "@/components/ui/CountUp";
import Reveal from "@/components/ui/Reveal";
import type { HomeContent } from "@/lib/types";

export default function Intro({ home }: { home: HomeContent }) {
  return (
    <section className="border-t border-line bg-ivory py-20 md:py-28">
      <div className="container-x grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Reveal>
            <p className="eyebrow">{home.introEyebrow}</p>
            <h2 className="mt-5 max-w-md font-display text-4xl leading-[1.02] text-chocolate md:text-5xl">
              {home.introTitle}
            </h2>
          </Reveal>
        </div>
        <div className="md:col-span-7">
          <Reveal delay={0.1}>
            <p className="max-w-2xl text-base leading-relaxed text-taupe-deep md:text-lg">
              {home.introBody}
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-12 grid grid-cols-2 gap-px bg-line md:grid-cols-4">
              {home.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="group bg-ivory-soft p-5 transition-colors duration-500 hover:bg-ivory md:p-6"
                >
                  <p className="font-display text-4xl text-gold-deep md:text-5xl">
                    <CountUp value={stat.value} />
                  </p>
                  <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-taupe">
                    {stat.label}
                  </p>
                  <span className="mt-4 block h-px w-8 origin-left scale-x-100 bg-gold/60 transition-transform duration-500 group-hover:scale-x-[2.2]" />
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
