import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ProjectsGrid from "@/components/projects/ProjectsGrid";
import CTASection from "@/components/sections/CTASection";
import { getHomepage, getPageHero, getProjects, getProjectsPage, getSiteSettings } from "@/lib/strapi";

export const revalidate = 15;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getProjectsPage();
  const title = page.seo?.metaTitle || "Projects";
  const description =
    page.seo?.metaDescription || "Selected residences, workspaces and interiors built and finished by Griha Roopam.";
  const ogImage = page.seo?.ogImage;
  return {
    title,
    description,
    ...(ogImage ? { openGraph: { title, description, images: [{ url: ogImage }] } } : {}),
  };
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

  return (
    <>
      <PageHeader
        eyebrow={page.eyebrow}
        title={page.title}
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
