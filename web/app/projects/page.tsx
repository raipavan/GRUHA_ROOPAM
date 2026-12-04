import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ProjectsGrid from "@/components/projects/ProjectsGrid";
import CTASection from "@/components/sections/CTASection";
import { getHomepage, getProjects, getProjectsPage, getSiteSettings } from "@/lib/strapi";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getProjectsPage();
  const title = page.seo?.metaTitle || "Projects";
  const description =
    page.seo?.metaDescription ||
    "Selected residences, workspaces and interiors delivered by Griha Roopam across Hyderabad.";
  const ogImage = page.seo?.ogImage;
  return {
    title,
    description,
    ...(ogImage ? { openGraph: { title, description, images: [{ url: ogImage }] } } : {}),
  };
}

export default async function ProjectsPage() {
  const [page, projects, settings, home] = await Promise.all([
    getProjectsPage(),
    getProjects(),
    getSiteSettings(),
    getHomepage(),
  ]);

  return (
    <>
      <PageHeader eyebrow={page.eyebrow} title={page.title} intro={page.intro} />
      <ProjectsGrid
        projects={projects}
        filterAllLabel={page.filterAllLabel}
        emptyMessage={page.emptyMessage}
      />
      <CTASection settings={settings} heading={home.ctaHeading} image={home.ctaImage} />
    </>
  );
}
