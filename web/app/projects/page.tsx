import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ProjectsGrid from "@/components/projects/ProjectsGrid";
import CTASection from "@/components/sections/CTASection";
import { getProjects, getSiteSettings } from "@/lib/strapi";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Selected residences, workspaces and interiors delivered by Griha Roopam across Hyderabad.",
};

export default async function ProjectsPage() {
  const [projects, settings] = await Promise.all([getProjects(), getSiteSettings()]);

  return (
    <>
      <PageHeader
        eyebrow="Selected work"
        title="Projects we've handed over."
        intro="A small selection of homes, workspaces and interiors. Each one designed, built and finished by the same team."
      />
      <ProjectsGrid projects={projects} />
      <CTASection settings={settings} />
    </>
  );
}
