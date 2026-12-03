import CTASection from "@/components/sections/CTASection";
import ConstructionSequence from "@/components/sections/ConstructionSequence";
import FeaturedProjects from "@/components/sections/FeaturedProjects";
import Interiors from "@/components/sections/Interiors";
import Intro from "@/components/sections/Intro";
import Marquee from "@/components/sections/Marquee";
import ProcessSection from "@/components/sections/ProcessSection";
import ServicesSection from "@/components/sections/ServicesSection";
import Testimonials from "@/components/sections/Testimonials";
import {
  getFeaturedProjects,
  getHomepage,
  getProcess,
  getProjects,
  getServices,
  getSiteSettings,
  getTestimonials,
} from "@/lib/strapi";

export const revalidate = 60;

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
      <ConstructionSequence poster={home.heroPoster} video={home.heroVideo} />
      <Intro home={home} />
      <Marquee />
      <Interiors title={home.interiorsTitle} body={home.interiorsBody} projects={interiors} />
      <FeaturedProjects projects={featured} />
      <ServicesSection services={services} />
      <ProcessSection steps={process} />
      <Testimonials testimonials={testimonials} />
      <CTASection settings={settings} />
    </>
  );
}
