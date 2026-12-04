import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectGallery from "@/components/projects/ProjectGallery";
import { getProject, getProjects, getProjectsPage } from "@/lib/strapi";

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
  const project = await getProject(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: project.title,
      description: project.summary,
      images: [{ url: project.cover }],
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, projects, page] = await Promise.all([
    getProject(slug),
    getProjects(),
    getProjectsPage(),
  ]);
  if (!project) notFound();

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
      <section className="relative h-[72vh] min-h-[520px] w-full overflow-hidden bg-chocolate-deep">
        <img
          src={project.cover}
          alt={`${project.title} — ${project.location}`}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-chocolate-deep via-chocolate-deep/25 to-chocolate-deep/30" />
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-chocolate-deep/80 via-chocolate-deep/35 to-transparent" />
        <div className="container-x absolute inset-x-0 bottom-0 pb-12 md:pb-16">
          <Link
            href="/projects"
            className="text-[10px] uppercase tracking-[0.2em] text-ivory/80 transition-colors hover:text-ivory"
          >
            {page.detailBackLabel}
          </Link>
          <p className="eyebrow-light mt-8">{project.category}</p>
          <h1 className="mt-3 max-w-4xl font-display text-5xl leading-[0.98] text-ivory md:text-7xl">
            {project.title}
          </h1>
        </div>
      </section>

      <section className="border-b border-line bg-sand/45">
        <div className="container-x grid grid-cols-2 gap-6 py-9 md:grid-cols-4">
          {meta.map((item) => (
            <div key={item.label}>
              <p className="text-[9px] uppercase tracking-[0.2em] text-gold-deep">{item.label}</p>
              <p className="mt-2 text-sm text-chocolate">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ivory py-16 md:py-24">
        <div className="container-x grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow">{page.detailBriefEyebrow}</p>
            <h2 className="mt-5 font-display text-3xl leading-tight text-chocolate md:text-4xl">
              {project.summary}
            </h2>
          </div>
          <div className="md:col-span-7 md:col-start-6">
            <p className="whitespace-pre-line text-base leading-relaxed text-taupe-deep">
              {project.description}
            </p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {project.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="rounded-full border border-olive/30 bg-olive/10 px-4 py-1.5 text-[10px] uppercase tracking-[0.14em] text-olive"
                >
                  {highlight}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-ivory pb-20 md:pb-28">
        <div className="container-x">
          <ProjectGallery images={gallery} title={project.title} />
        </div>
      </section>

      {next && next.slug !== project.slug && (
        <Link href={`/projects/${next.slug}`} className="group relative block overflow-hidden bg-chocolate">
          <img
            src={next.cover}
            alt={`Next project: ${next.title}`}
            loading="lazy"
            className="h-[60vh] w-full object-cover opacity-60 transition-all duration-[1.6s] group-hover:scale-105 group-hover:opacity-70"
          />
          <div className="absolute inset-0 bg-chocolate/55" />
          <div className="container-x absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="eyebrow-light">{page.detailNextEyebrow}</p>
            <h2 className="mt-4 font-display text-4xl text-ivory md:text-6xl">{next.title}</h2>
            <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-ivory/75">
              {next.location} · {next.year}
            </p>
          </div>
        </Link>
      )}
    </>
  );
}
