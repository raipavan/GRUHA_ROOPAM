import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import type { Project } from "@/lib/types";

export default function FeaturedProjects({ projects }: { projects: Project[] }) {
  return (
    <section className="border-t border-line bg-ivory py-20 md:py-28">
      <div className="container-x">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <p className="eyebrow">Selected work</p>
            <h2 className="mt-5 max-w-xl font-display text-4xl leading-[1.02] text-chocolate md:text-5xl">
              Homes, studios and spaces we&apos;ve handed over.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Link href="/projects" className="link-line text-[11px] uppercase tracking-[0.2em] text-taupe-deep hover:text-chocolate">
              View all projects →
            </Link>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          {projects.map((project, index) => (
            <Reveal key={project.slug} delay={index * 0.08} className={index === 1 ? "md:mt-14" : ""}>
              <Link href={`/projects/${project.slug}`} className="group block">
                <div className="relative overflow-hidden bg-sand/40">
                  <img
                    src={project.cover}
                    alt={`${project.title} — ${project.category} project in ${project.location}`}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-chocolate-deep/65 via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full border border-ivory/20 bg-olive/90 px-3 py-1 text-[9px] uppercase tracking-[0.18em] text-ivory backdrop-blur">
                    {project.category}
                  </span>
                  <span className="absolute bottom-4 right-4 text-[10px] uppercase tracking-[0.18em] text-ivory/85">
                    {project.year}
                  </span>
                </div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-2xl text-chocolate transition-colors group-hover:text-gold-deep">
                      {project.title}
                    </h3>
                    <p className="mt-1 text-xs uppercase tracking-[0.14em] text-taupe">
                      {project.location}
                    </p>
                  </div>
                  <span className="mt-1 text-gold-deep transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1">
                    ↗
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
