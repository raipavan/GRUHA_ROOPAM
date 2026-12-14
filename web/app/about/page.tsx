import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/ConnectedSeoHead";
import PageHeader from "@/components/PageHeader";
import CTA from "@/components/sections/CTASection";
import ProcessStack from "@/components/sections/ProcessStack";
import Testimonials from "@/components/sections/Testimonials";
import CountUp from "@/components/ui/CountUp";
import Reveal from "@/components/ui/Reveal";
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import { buildPageJsonLd, buildPageMetadata } from "@/lib/seo";
import { hdPicture } from "@/lib/showcase";
import { seedHome } from "@/lib/seed";
import {
  getAbout,
  getHomepage,
  getPageHero,
  getShowcase,
  getSiteSettings,
  getTeam,
  getTestimonials,
} from "@/lib/strapi";

export const revalidate = 15;

export async function generateMetadata(): Promise<Metadata> {
  const [about, settings] = await Promise.all([getAbout(), getSiteSettings()]);
  return buildPageMetadata({
    seo: about.seo,
    settings,
    path: "/about",
    fallbackTitle: "About Us",
    fallbackDescription:
      "Griha Roopam is a design-and-build studio. Architects, engineers and interior designers working as one team — one accountable practice from first sketch to handover.",
  });
}

const STORY_FALLBACK = hdPicture("archedLounge");

export default async function AboutPage() {
  const [about, home, showcase, settings, team, testimonials, hero] = await Promise.all([
    getAbout(),
    getHomepage(),
    getShowcase(),
    getSiteSettings(),
    getTeam(),
    getTestimonials(),
    getPageHero("about-page"),
  ]);

  const stats = home.stats.length ? home.stats : seedHome.stats;
  // A CMS upload wins; otherwise use the HD photograph rather than the old render.
  const storyFromCms = about.storyImage && about.storyImage.startsWith("http");
  const storyImage = storyFromCms ? about.storyImage! : STORY_FALLBACK.src;
  const storySrcSet = storyFromCms ? luxSrcSetFromUrl(storyImage) : STORY_FALLBACK.srcSet;
  const jsonLd = buildPageJsonLd({
    seo: about.seo,
    settings,
    path: "/about",
    title: about.seo?.seoTitle || about.seo?.metaTitle || "About Us",
    description:
      about.seo?.seoDescription ||
      about.seo?.metaDescription ||
      about.heroIntro ||
      settings.footerNote,
    image: hero.src,
    defaultSchemaType: "WebPage",
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHeader
        eyebrow={about.eyebrow}
        title={about.seo?.h1Heading || about.storyTitle}
        intro={about.heroIntro || settings.footerNote}
        picture={hero}
        meta={stats.slice(0, 3)}
      />

      {/* story */}
      <section data-nav-theme="light" className="bg-ivory py-[clamp(5rem,10vw,9rem)] text-chocolate">
        <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal>
              <figure className="group relative overflow-hidden rounded-[3px] bg-chocolate">
                <img
                  src={storyImage}
                  srcSet={storySrcSet}
                  sizes="(min-width: 1024px) 38vw, 92vw"
                  alt={STORY_FALLBACK.alt}
                  className="aspect-[4/5] w-full object-cover transition-transform duration-[1.6s] ease-out group-hover:scale-[1.04]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1B0D0C]/60 to-transparent" />
                <figcaption className="spec-label absolute bottom-5 left-5 rounded-full bg-[#1B0D0C]/55 px-3 py-1.5 text-ivory backdrop-blur-md">
                  {about.badgeText}
                </figcaption>
              </figure>
            </Reveal>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <p className="spec-label text-olive">{about.storyEyebrow}</p>
              <p className="mt-7 whitespace-pre-line font-display text-[clamp(1.25rem,1rem+0.8vw,1.75rem)] font-light leading-[1.45] text-chocolate/90">
                {about.story}
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-[3px] bg-chocolate/15 sm:grid-cols-4">
                {stats.map((stat) => (
                  <div key={stat.label} className="bg-ivory p-5">
                    <p className="font-display text-3xl text-gold-deep md:text-4xl">
                      <CountUp value={stat.value} />
                    </p>
                    <p className="spec-label mt-2 text-taupe">{stat.label}</p>
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal delay={0.16}>
              <div className="mt-12 border-t border-chocolate/15 pt-8">
                <p className="spec-label text-olive">{about.missionEyebrow}</p>
                <h2 className="mt-4 font-display text-[clamp(1.8rem,1.3rem+1.6vw,3rem)] font-light leading-[1.05] tracking-[-0.02em]">
                  {about.missionTitle}
                </h2>
                <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-chocolate/70">{about.mission}</p>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <Link
                  href={about.primaryCtaHref || "/contact"}
                  className="tap-44 inline-flex items-center gap-3 rounded-full bg-chocolate px-7 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-gold hover:text-chocolate"
                >
                  {about.primaryCtaLabel} →
                </Link>
                <Link
                  href={about.secondaryCtaHref || "/projects"}
                  className="tap-44 inline-flex items-center rounded-full border border-chocolate/30 px-7 py-4 text-[11px] font-bold uppercase tracking-[0.2em] transition-colors hover:border-gold-deep hover:text-gold-deep"
                >
                  {about.secondaryCtaLabel}
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* values */}
      <section data-nav-theme="dark" className="relative overflow-hidden bg-chocolate-deep py-[clamp(5rem,10vw,9rem)] text-ivory">
        <div className="blueprint-grid-dark pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
        <div className="container-x relative">
          <Reveal>
            <p className="spec-label text-gold">{about.valuesHeading.eyebrow}</p>
            <h2 className="text-display-md mt-5 max-w-3xl font-display font-light">{about.valuesHeading.title}</h2>
          </Reveal>
          <div className="mt-14 grid gap-px overflow-hidden rounded-[3px] bg-ivory/10 md:grid-cols-2 lg:grid-cols-4">
            {about.values.map((value, index) => (
              <Reveal key={value.title} delay={index * 0.06}>
                <div className="group relative h-full bg-chocolate-deep p-8 transition-colors duration-500 hover:bg-chocolate">
                  <span className="font-display text-5xl font-light text-gold/80">{String(index + 1).padStart(2, "0")}</span>
                  <h3 className="mt-10 font-display text-2xl font-light">{value.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ivory/65">{value.description}</p>
                  <span className="mt-6 block h-px w-10 origin-left bg-gold transition-transform duration-700 group-hover:scale-x-[3]" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ProcessStack heading={showcase.buildHeading} steps={showcase.buildSteps} />

      {/* people */}
      <section data-nav-theme="light" className="bg-sand py-[clamp(5rem,10vw,9rem)] text-chocolate">
        <div className="container-x">
          <Reveal>
            <p className="spec-label text-olive">{about.peopleHeading.eyebrow}</p>
            <h2 className="text-display-md mt-5 max-w-3xl font-display font-light">{about.peopleHeading.title}</h2>
          </Reveal>
          <div className="mt-14 grid gap-px overflow-hidden rounded-[3px] bg-chocolate/15 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member, index) => (
              <Reveal key={member.name} delay={index * 0.06}>
                <div className="group h-full bg-sand p-8 transition-colors duration-500 hover:bg-ivory">
                  {member.photo ? (
                    <img
                      src={member.photo}
                      srcSet={luxSrcSetFromUrl(member.photo)}
                      sizes="80px"
                      alt={`${member.name} — ${member.role}`}
                      loading="lazy"
                      className="h-20 w-20 rounded-full object-cover"
                    />
                  ) : (
                    <div className="grid h-20 w-20 place-items-center rounded-full border border-gold-deep/50 font-display text-2xl text-gold-deep">
                      {member.name
                        .split(" ")
                        .map((part: string) => part[0])
                        .slice(0, 2)
                        .join("")}
                    </div>
                  )}
                  <h3 className="mt-8 font-display text-2xl font-light">{member.name}</h3>
                  <p className="spec-label mt-2 text-olive">{member.role}</p>
                  <p className="mt-4 text-sm leading-relaxed text-chocolate/75">{member.bio}</p>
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
