import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import ProcessSection from "@/components/sections/ProcessSection";
import Testimonials from "@/components/sections/Testimonials";
import CountUp from "@/components/ui/CountUp";
import Reveal from "@/components/ui/Reveal";
import CTA from "@/components/sections/CTASection";
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import { IMG, seedHome } from "@/lib/seed";
import {
  getAbout,
  getHomepage,
  getProcess,
  getSiteSettings,
  getTeam,
  getTestimonials,
} from "@/lib/strapi";

export async function generateMetadata(): Promise<Metadata> {
  const about = await getAbout();
  const title = about.seo?.metaTitle || "About Us";
  const description =
    about.seo?.metaDescription ||
    "Griha Roopam is a design-and-build studio in Hyderabad. Architects, engineers and interior designers working as one team — one accountable practice from first sketch to handover.";
  const ogImage = about.seo?.ogImage;
  return {
    title,
    description,
    ...(ogImage ? { openGraph: { title, description, images: [{ url: ogImage }] } } : {}),
  };
}

export default async function AboutPage() {
  const [about, home, process, settings, team, testimonials] = await Promise.all([
    getAbout(),
    getHomepage(),
    getProcess(),
    getSiteSettings(),
    getTeam(),
    getTestimonials(),
  ]);

  const stats = home.stats.length ? home.stats : seedHome.stats;
  const storyImage = about.storyImage ?? IMG.villa2;
  const storySrcSet = luxSrcSetFromUrl(storyImage);

  return (
    <>
      <PageHeader
        eyebrow={about.eyebrow}
        title={about.storyTitle}
        intro={about.heroIntro || settings.footerNote}
      />

      <section className="border-b border-line bg-ivory py-16 md:py-24">
        <div className="container-x grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Reveal>
              <div className="group relative overflow-hidden bg-sand/40">
                <img
                  src={storyImage}
                  srcSet={storySrcSet}
                  sizes="(min-width: 768px) 38vw, 92vw"
                  alt="A Griha Roopam residence"
                  className="aspect-[4/5] w-full object-cover transition-transform duration-[1.6s] ease-out group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-chocolate-deep/45 to-transparent" />
                <span className="absolute bottom-5 left-5 rounded-full border border-ivory/25 bg-chocolate-deep/60 px-3 py-1.5 text-[9px] uppercase tracking-[0.18em] text-ivory/90 backdrop-blur">
                  {about.badgeText}
                </span>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-6 grid grid-cols-2 gap-px bg-line">
                {stats.map((stat) => (
                  <div key={stat.label} className="bg-ivory-soft p-4">
                    <p className="font-display text-3xl text-gold-deep">
                      <CountUp value={stat.value} />
                    </p>
                    <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-taupe">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="md:col-span-6 md:col-start-7">
            <Reveal>
              <p className="eyebrow">{about.storyEyebrow}</p>
              <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-taupe-deep">
                {about.story}
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-10 border-t border-line pt-8">
                <p className="eyebrow">{about.missionEyebrow}</p>
                <h2 className="mt-4 font-display text-3xl leading-tight text-chocolate">
                  {about.missionTitle}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-taupe-deep">{about.mission}</p>
              </div>
            </Reveal>
            <Reveal delay={0.16}>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <Link href={about.primaryCtaHref || "/contact"} className="btn-solid">
                  {about.primaryCtaLabel}
                </Link>
                <Link href={about.secondaryCtaHref || "/projects"} className="btn-ghost">
                  {about.secondaryCtaLabel}
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-ivory py-16 md:py-24">
        <div className="container-x">
          <Reveal>
            <p className="eyebrow">{about.valuesHeading.eyebrow}</p>
            <h2 className="mt-5 max-w-2xl font-display text-4xl leading-[1.02] text-chocolate md:text-5xl">
              {about.valuesHeading.title}
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-px bg-line md:grid-cols-2 lg:grid-cols-4">
            {about.values.map((value, index) => (
              <Reveal key={value.title} delay={index * 0.06}>
                <div className="group h-full bg-ivory p-7 transition-colors duration-500 hover:bg-ivory-soft">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-gold-deep">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-6 font-display text-2xl text-chocolate">{value.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-taupe-deep">{value.description}</p>
                  <span className="mt-5 block h-px w-8 origin-left bg-gold/50 transition-transform duration-500 group-hover:scale-x-[2.4]" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ProcessSection heading={home.processHeading} steps={process} />

      <section className="border-y border-chocolate/15 bg-sand py-16 md:py-24">
        <div className="container-x">
          <Reveal>
            <p className="eyebrow">{about.peopleHeading.eyebrow}</p>
            <h2 className="mt-5 max-w-2xl font-display text-4xl leading-[1.02] text-chocolate md:text-5xl">
              {about.peopleHeading.title}
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-px bg-chocolate/15 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member, index) => (
              <Reveal key={member.name} delay={index * 0.06}>
                <div className="h-full bg-sand p-7">
                  {member.photo ? (
                    <img
                      src={member.photo}
                      srcSet={luxSrcSetFromUrl(member.photo)}
                      sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw"
                      alt={`${member.name} — ${member.role}`}
                      loading="lazy"
                      className="h-14 w-14 rounded-full object-cover"
                    />
                  ) : (
                    <div className="grid h-14 w-14 place-items-center rounded-full border border-chocolate/35 font-display text-lg text-chocolate">
                      {member.name
                        .split(" ")
                        .map((part: string) => part[0])
                        .slice(0, 2)
                        .join("")}
                    </div>
                  )}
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

      <Testimonials heading={home.testimonialsHeading} testimonials={testimonials} />

      <CTA settings={settings} heading={home.ctaHeading} image={home.ctaImage} />
    </>
  );
}
