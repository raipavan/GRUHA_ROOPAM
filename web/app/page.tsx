import type { Metadata } from "next";
import CTASection from "@/components/sections/CTASection";
import ConstructionSequence from "@/components/sections/ConstructionSequence";
import CraftSection from "@/components/sections/CraftSection";
import FaqSection from "@/components/sections/FaqSection";
import FeaturedProjects from "@/components/sections/FeaturedProjects";
import Interiors from "@/components/sections/Interiors";
import Intro from "@/components/sections/Intro";
import Marquee from "@/components/sections/Marquee";
import ProcessSection from "@/components/sections/ProcessSection";
import ServicesSection from "@/components/sections/ServicesSection";
import Testimonials from "@/components/sections/Testimonials";
import TrustStrip from "@/components/sections/TrustStrip";
import StickyCTA from "@/components/StickyCTA";
import {
  getFeaturedProjects,
  getHomepage,
  getProcess,
  getProjects,
  getServices,
  getSiteSettings,
  getTestimonials,
} from "@/lib/strapi";

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHomepage();
  const title = home.seo?.metaTitle;
  const description = home.seo?.metaDescription;
  const ogImage = home.seo?.ogImage;
  return {
    ...(title ? { title: { absolute: title } } : {}),
    ...(description ? { description } : {}),
    ...(ogImage
      ? {
          openGraph: { images: [{ url: ogImage }] },
          twitter: { images: [ogImage] },
        }
      : {}),
  };
}

export default async function HomePage() {
  const [home, featured, projects, services, process, testimonials, settings] = await Promise.all([
    getHomepage(),
    getFeaturedProjects(),
    getProjects(),
    getServices(),
    getProcess(),
    getTestimonials(),
    getSiteSettings(),
  ]);

  const interiorProjects = projects.filter((project) => project.category === "Interiors");
  const interiors = interiorProjects.length >= 3 ? interiorProjects : projects;

  return (
    <>
      <ConstructionSequence
        home={home}
        poster={home.heroPoster}
        video={home.heroVideo}
      />
      <Intro home={home} />
      <TrustStrip points={home.trustPoints} />
      <Marquee words={home.marqueeWords} />
      <Interiors
        eyebrow={home.interiorsEyebrow}
        title={home.interiorsTitle}
        body={home.interiorsBody}
        scrollHint={home.interiorsScrollHint}
        projects={interiors}
      />
      <FeaturedProjects heading={home.featuredHeading} projects={featured} />
      <ServicesSection heading={home.servicesHeading} services={services} />
      <ProcessSection heading={home.processHeading} steps={process} />
      <CraftSection
        heading={home.craftHeading}
        tagline={home.craftTagline}
        items={home.craftItems}
      />
      <Testimonials heading={home.testimonialsHeading} testimonials={testimonials} />
      <FaqSection heading={home.faqHeading} faqs={home.faqs ?? []} />
      <CTASection settings={settings} heading={home.ctaHeading} image={home.ctaImage} />
      <StickyCTA label={home.ctaLabel || "Start your project"} href={home.ctaHref || "/contact"} />
    </>
  );
}
