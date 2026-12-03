import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/ui/Reveal";
import CTA from "@/components/sections/CTASection";
import { getAbout, getSiteSettings, getTeam } from "@/lib/strapi";
import { IMG } from "@/lib/seed";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Studio",
  description:
    "Griha Roopam is a design-and-build studio in Hyderabad. Architects, engineers and interior designers working as one team.",
};

export default async function AboutPage() {
  const [about, settings, team] = await Promise.all([
    getAbout(),
    getSiteSettings(),
    getTeam(),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="The studio"
        title={about.storyTitle}
        intro={settings.footerNote}
      />

      <section className="border-b border-line bg-ivory py-16 md:py-24">
        <div className="container-x grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Reveal>
              <div className="relative overflow-hidden bg-sand/40">
                <img
                  src={IMG.villa2}
                  alt="A Griha Roopam residence"
                  className="aspect-[4/5] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-chocolate-deep/45 to-transparent" />
              </div>
              <div className="mt-6 grid grid-cols-2 gap-px bg-line">
                <div className="bg-ivory-soft p-4">
                  <p className="font-display text-3xl text-gold-deep">18</p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-taupe">
                    Years in practice
                  </p>
                </div>
                <div className="bg-ivory-soft p-4">
                  <p className="font-display text-3xl text-gold-deep">120+</p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-taupe">
                    Projects delivered
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <Reveal>
              <p className="eyebrow">Our story</p>
              <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-taupe-deep">
                {about.story}
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-10 border-t border-line pt-8">
                <p className="eyebrow">Our mission</p>
                <h2 className="mt-4 font-display text-3xl leading-tight text-chocolate">
                  {about.missionTitle}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-taupe-deep">{about.mission}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-ivory py-16 md:py-24">
        <div className="container-x">
          <Reveal>
            <p className="eyebrow">What we value</p>
            <h2 className="mt-5 max-w-2xl font-display text-4xl leading-[1.02] text-chocolate md:text-5xl">
              Four things we refuse to compromise.
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-px bg-line md:grid-cols-2 lg:grid-cols-4">
            {about.values.map((value, index) => (
              <Reveal key={value.title} delay={index * 0.06}>
                <div className="h-full bg-ivory p-7">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-gold-deep">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-6 font-display text-2xl text-chocolate">{value.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-taupe-deep">{value.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-chocolate/15 bg-sand py-16 md:py-24">
        <div className="container-x">
          <Reveal>
            <p className="eyebrow">The people</p>
            <h2 className="mt-5 max-w-2xl font-display text-4xl leading-[1.02] text-chocolate md:text-5xl">
              Small by choice, senior by design.
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-px bg-chocolate/15 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member, index) => (
              <Reveal key={member.name} delay={index * 0.06}>
                <div className="h-full bg-sand p-7">
                  <div className="grid h-14 w-14 place-items-center rounded-full border border-chocolate/35 font-display text-lg text-chocolate">
                    {member.name
                      .split(" ")
                      .map((part: string) => part[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                  <h3 className="mt-6 text-lg font-medium text-chocolate">{member.name}</h3>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-olive">
                    {member.role}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-chocolate/80">{member.bio}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CTA settings={settings} />
    </>
  );
}
