import Link from "next/link";
import ParallaxMedia from "@/components/ui/ParallaxMedia";
import Reveal from "@/components/ui/Reveal";
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import type { Project, SectionHeading } from "@/lib/types";

export default function FeaturedProjects({
  heading,
  projects,
}: {
  heading: SectionHeading;
  projects: Project[];
}) {
  return (
    <section className="border-t border-line bg-ivory py-20 md:py-28">
      <div className="container-x">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <p className="eyebrow">{heading.eyebrow}</p>
            <h2 className="mt-5 max-w-xl font-display text-4xl leading-[1.02] text-chocolate md:text-5xl">
              {heading.title}
            </h2>
          </Reveal>
          {heading.linkLabel ? (
            <Reveal delay={0.1}>
              <Link
                href={heading.linkHref || "/projects"}
                className="link-line text-[11px] uppercase tracking-[0.2em] text-taupe-deep hover:text-chocolate"
              >
                {heading.linkLabel}
              </Link>
            </Reveal>
          ) : null}
        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          {projects.map((project, index) => (
            <Reveal key={project.slug} delay={index * 0.08} className={index === 1 ? "md:mt-14" : ""}>
              <Link href={`/projects/${project.slug}`} className="group block">
                <div className="relative overflow-hidden bg-sand/40">
                  <ParallaxMedia
                    src={project.cover}
                    srcSet={luxSrcSetFromUrl(project.cover)}
                    sizes="(min-width: 768px) 31vw, 92vw"
                    alt={`${project.title} — ${project.category} project in ${project.location}`}
                    className="aspect-[4/5] w-full transition-transform duration-[1.2s] ease-out group-hover:scale-[1.02]"
                    amount={22}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-chocolate-deep/65 via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full border border-ivory/20 bg-olive/90 px-3 py-1 text-[9px] uppercase tracking-[0.18em] text-ivory backdrop-blur">
                    {project.category}
                  </span>
                  <span className="absolute bottom-4 right-4 text-[10px] uppercase tracking-[0.18em] text-ivory/85">
                    {project.year}
                  </span>
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gold transition-transform duration-700 ease-out group-hover:scale-x-100" />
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
