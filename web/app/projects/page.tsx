import type { Metadata } from "next";
import { JsonLd } from "@/components/ConnectedSeoHead";
import PageHeader from "@/components/PageHeader";
import ProjectsGrid from "@/components/projects/ProjectsGrid";
import CTASection from "@/components/sections/CTASection";
import { buildPageJsonLd, buildPageMetadata } from "@/lib/seo";
import { getHomepage, getPageHero, getProjects, getProjectsPage, getSiteSettings } from "@/lib/strapi";

export const revalidate = 15;

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([getProjectsPage(), getSiteSettings()]);
  return buildPageMetadata({
    seo: page.seo,
    settings,
    path: "/projects",
    fallbackTitle: "Projects",
    fallbackDescription: "Selected residences, workspaces and interiors built and finished by Griha Roopam.",
  });
}

export default async function ProjectsPage() {
  const [page, projects, settings, home, hero] = await Promise.all([
    getProjectsPage(),
    getProjects(),
    getSiteSettings(),
    getHomepage(),
    getPageHero("projects-page"),
  ]);

  const residences = projects.filter((project) => project.category === "Residential").length;
  const interiors = projects.filter((project) => project.category === "Interiors").length;
  const jsonLd = buildPageJsonLd({
    seo: page.seo,
    settings,
    path: "/projects",
    title: page.seo?.seoTitle || page.seo?.metaTitle || "Projects",
    description: page.seo?.seoDescription || page.seo?.metaDescription || page.intro,
    image: hero.src,
    defaultSchemaType: "WebPage",
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHeader
        eyebrow={page.eyebrow}
        title={page.seo?.h1Heading || page.title}
        intro={page.intro}
        picture={hero}
        meta={[
          { label: "Projects", value: String(projects.length).padStart(2, "0") },
          { label: "Residences", value: String(residences).padStart(2, "0") },
          { label: "Interiors", value: String(interiors).padStart(2, "0") },
        ]}
      />
      <ProjectsGrid projects={projects} filterAllLabel={page.filterAllLabel} emptyMessage={page.emptyMessage} />
      <CTASection settings={settings} heading={home.ctaHeading} image={home.ctaImage} />
    </>
  );
}
