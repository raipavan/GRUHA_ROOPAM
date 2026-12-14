import type { Metadata } from "next";
import { JsonLd } from "@/components/ConnectedSeoHead";
import CTASection from "@/components/sections/CTASection";
import Disciplines from "@/components/sections/Disciplines";
import FaqSection from "@/components/sections/FaqSection";
import HeroCinema from "@/components/sections/HeroCinema";
import InteractiveFloorPlan from "@/components/sections/InteractiveFloorPlan";
import ProcessStack from "@/components/sections/ProcessStack";
import ProjectsRail from "@/components/sections/ProjectsRail";
import SiteToSanctuary from "@/components/sections/SiteToSanctuary";
import SpatialCarousel3D from "@/components/sections/SpatialCarousel3D";
import StudioVision from "@/components/sections/StudioVision";
import Testimonials from "@/components/sections/Testimonials";
import StickyCTA from "@/components/StickyCTA";
import { hdSrc, hdSrcSet } from "@/lib/hdImages";
import { buildPageJsonLd, buildPageMetadata } from "@/lib/seo";
import { getHomepage, getLuxeHome, getShowcase, getSiteSettings, getSpaces, getTestimonials } from "@/lib/strapi";

export const revalidate = 15;

export async function generateMetadata(): Promise<Metadata> {
  const [home, settings] = await Promise.all([getHomepage(), getSiteSettings()]);
  return buildPageMetadata({
    seo: home.seo,
    settings,
    path: "/",
    fallbackTitle: `${settings.brandName} — ${settings.tagline}`,
    fallbackDescription: settings.footerNote,
    isHome: true,
  });
}

export default async function HomePage() {
  const [home, luxe, showcase, spaces, testimonials, settings] = await Promise.all([
    getHomepage(),
    getLuxeHome(),
    getShowcase(),
    getSpaces(),
    getTestimonials(),
    getSiteSettings(),
  ]);

  const lifestyle = spaces.filter((space) => space.tier === "lifestyle");
  const jsonLd = buildPageJsonLd({
    seo: home.seo,
    settings,
    path: "/",
    title: home.seo?.seoTitle || home.seo?.metaTitle || `${settings.brandName} — ${settings.tagline}`,
    description: home.seo?.seoDescription || home.seo?.metaDescription || settings.footerNote,
    defaultSchemaType: "LocalBusiness",
    faqs: home.faqs,
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <HeroCinema content={showcase} h1Override={home.seo?.h1Heading} />
      <StudioVision
        content={luxe}
        image={luxe.visionImage || hdSrc("archedLounge", 1920)}
        srcSet={luxe.visionImage ? luxe.visionSrcSet : hdSrcSet("archedLounge")}
      />
      <Disciplines heading={showcase.disciplinesHeading} crafts={showcase.disciplines} />
      <ProjectsRail heading={showcase.workHeading} categories={showcase.workCategories} projects={showcase.workItems} />
      <SiteToSanctuary eyebrow={showcase.sanctuaryEyebrow} statement={showcase.sanctuaryStatement} tiles={showcase.sanctuaryTiles} />
      <SpatialCarousel3D heading={luxe.lifestyleHeading} spaces={lifestyle.length ? lifestyle : spaces} />
      <InteractiveFloorPlan heading={luxe.blueprintHeading} note={luxe.blueprintNote} spaces={spaces} />
      <ProcessStack heading={showcase.buildHeading} steps={showcase.buildSteps} />
      <Testimonials heading={home.testimonialsHeading} testimonials={testimonials} />
      <FaqSection heading={home.faqHeading} faqs={home.faqs ?? []} />
      <CTASection settings={settings} heading={home.ctaHeading} image={home.ctaImage} />
      <StickyCTA label={home.ctaLabel || "Book a private viewing"} href={home.ctaHref || "/contact"} />
    </>
  );
}
