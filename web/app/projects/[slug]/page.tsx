import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/ConnectedSeoHead";
import ProjectGallery from "@/components/projects/ProjectGallery";
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import { buildPageJsonLd, buildPageMetadata } from "@/lib/seo";
import { getProject, getProjects, getProjectsPage, getSiteSettings } from "@/lib/strapi";

export const revalidate = 15;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [project, settings] = await Promise.all([getProject(slug), getSiteSettings()]);
  if (!project) return { title: "Project not found" };
  return buildPageMetadata({
    seo: project.seo,
    settings,
    path: `/projects/${project.slug}`,
    fallbackTitle: project.title,
    fallbackDescription: project.summary || project.description,
    fallbackImage: project.cover,
  });
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, projects, page, settings] = await Promise.all([
    getProject(slug),
    getProjects(),
    getProjectsPage(),
    getSiteSettings(),
  ]);
  if (!project) notFound();

  const jsonLd = buildPageJsonLd({
    seo: project.seo,
    settings,
    path: `/projects/${project.slug}`,
    title: project.seo?.seoTitle || project.seo?.metaTitle || project.title,
    description: project.seo?.seoDescription || project.seo?.metaDescription || project.summary || project.description,
    image: project.cover,
    defaultSchemaType: "CreativeWork",
    project: {
      location: project.location,
      year: project.year,
      category: project.category,
    },
  });

  const index = projects.findIndex((item) => item.slug === project.slug);
  const next = projects[(index + 1 + projects.length) % projects.length] ?? projects[0];
  const gallery = Array.from(new Set([project.cover, ...project.gallery]));

  const meta = [
    { label: "Location", value: project.location },
    { label: "Year", value: project.year },
    { label: "Area", value: project.area },
    { label: "Type", value: project.category },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <section data-nav-theme="dark" className="relative min-h-[100svh] w-full overflow-hidden bg-chocolate-deep text-ivory">
        <img
          src={project.cover}
          srcSet={luxSrcSetFromUrl(project.cover)}
          sizes="100vw"
          alt={`${project.title} — ${project.location}`}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1B0D0C] via-[#1B0D0C]/25 to-[#1B0D0C]/50" />
        <div className="container-x relative flex min-h-[100svh] flex-col justify-end pb-10 pt-36 md:pb-14">
          <Link href="/projects" className="spec-label text-ivory/70 transition-colors hover:text-gold">
            ← {page.detailBackLabel}
          </Link>
          <p className="spec-label mt-10 text-gold">{project.category}</p>
          <h1 className="mt-4 max-w-[14ch] font-display text-[clamp(2.8rem,1.2rem+5.6vw,7.5rem)] font-light leading-[0.94] tracking-[-0.035em]">
            {project.seo?.h1Heading || project.title}
          </h1>
          <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-ivory/20 pt-7 md:grid-cols-4">
            {meta.map((item) => (
              <div key={item.label}>
                <dt className="spec-label text-ivory/50">{item.label}</dt>
                <dd className="mt-2 font-display text-xl">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section data-nav-theme="light" className="bg-ivory py-[clamp(5rem,10vw,9rem)] text-chocolate">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="spec-label text-olive">{page.detailBriefEyebrow}</p>
            <h2 className="mt-5 font-display text-[clamp(1.9rem,1.3rem+1.9vw,3.2rem)] font-light leading-[1.06] tracking-[-0.02em]">
              {project.summary}
            </h2>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="whitespace-pre-line text-[15px] leading-relaxed text-chocolate/75">{project.description}</p>
            <ul className="mt-10 border-t border-chocolate/15">
              {project.highlights.map((highlight, k) => (
                <li key={highlight} className="flex items-baseline gap-4 border-b border-chocolate/10 py-3 text-sm">
                  <span className="spec-label text-gold-deep">{String(k + 1).padStart(2, "0")}</span>
                  {highlight}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section data-nav-theme="light" className="bg-ivory pb-[clamp(5rem,10vw,9rem)]">
        <div className="container-x">
          <ProjectGallery images={gallery} title={project.title} />
        </div>
      </section>

      {next && next.slug !== project.slug && (
        <Link href={`/projects/${next.slug}`} data-nav-theme="dark" data-cursor="Next" className="group relative block overflow-hidden bg-chocolate-deep text-ivory">
          <img
            src={next.cover}
            srcSet={luxSrcSetFromUrl(next.cover)}
            sizes="100vw"
            alt={`Next project: ${next.title}`}
            loading="lazy"
            className="h-[80vh] w-full object-cover opacity-70 transition-all duration-[1.8s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04] group-hover:opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B0D0C]/85 via-[#1B0D0C]/30 to-[#1B0D0C]/40" />
          <div className="container-x absolute inset-x-0 bottom-0 pb-12 md:pb-16">
            <p className="spec-label text-gold">{page.detailNextEyebrow}</p>
            <h2 className="mt-4 font-display text-[clamp(2.4rem,1.2rem+4.4vw,6rem)] font-light leading-[0.95] tracking-[-0.03em]">
              {next.title} <span className="inline-block transition-transform duration-500 group-hover:translate-x-3">→</span>
            </h2>
            <p className="spec-label mt-3 text-ivory/60">
              {next.location} · {next.year}
            </p>
          </div>
        </Link>
      )}
    </>
  );
}
