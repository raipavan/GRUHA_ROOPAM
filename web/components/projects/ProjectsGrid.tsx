"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import type { Project, ProjectCategory } from "@/lib/types";

const filters: Array<"All" | ProjectCategory> = ["All", "Residential", "Commercial", "Interiors"];
const EASE = [0.22, 1, 0.36, 1] as const;

export default function ProjectsGrid({
  projects,
  filterAllLabel = "All",
  emptyMessage = "No projects in this category yet.",
}: {
  projects: Project[];
  filterAllLabel?: string;
  emptyMessage?: string;
}) {
  const [active, setActive] = useState<"All" | ProjectCategory>("All");

  const filtered = useMemo(
    () => (active === "All" ? projects : projects.filter((project) => project.category === active)),
    [active, projects],
  );

  return (
    <section data-nav-theme="dark" className="bg-chocolate-deep py-[clamp(4rem,8vw,7rem)] text-ivory">
      <div className="container-x">
        <div className="flex flex-col gap-6 border-b border-ivory/15 pb-8 md:flex-row md:items-end md:justify-between">
          <p className="font-display text-[clamp(1.6rem,1.2rem+1.2vw,2.4rem)] font-light">
            {String(filtered.length).padStart(2, "0")} <span className="text-ivory/45">projects</span>
          </p>
          <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Filter projects">
            {filters.map((filter) => {
              const count = filter === "All" ? projects.length : projects.filter((p) => p.category === filter).length;
              if (filter !== "All" && count === 0) return null;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={active === filter}
                  onClick={() => setActive(filter)}
                  className={`tap-44 rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors ${
                    active === filter ? "bg-gold text-chocolate" : "text-ivory/60 hover:text-ivory"
                  }`}
                >
                  {filter === "All" ? filterAllLabel : filter}
                  <sup className="ml-1 text-[9px] opacity-70">{count}</sup>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid gap-x-6 gap-y-16 md:grid-cols-2 md:gap-y-24">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, index) => {
              const wide = index % 3 === 0;
              return (
                <motion.article
                  key={project.slug}
                  layout
                  initial={{ opacity: 0, y: 32 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.7, ease: EASE, delay: index * 0.03 }}
                  className={wide ? "md:col-span-2" : index % 3 === 2 ? "md:mt-24" : ""}
                >
                  <Link href={`/projects/${project.slug}`} data-cursor="View" className="group block">
                    <div className="relative overflow-hidden rounded-[2px] bg-chocolate">
                      <img
                        src={project.cover}
                        srcSet={luxSrcSetFromUrl(project.cover)}
                        sizes={wide ? "(min-width: 768px) 92vw, 92vw" : "(min-width: 768px) 46vw, 92vw"}
                        alt={`${project.title} in ${project.location}`}
                        loading="lazy"
                        className={`w-full object-cover transition-transform duration-[1.8s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.05] ${
                          wide ? "aspect-[4/3] md:aspect-[21/9]" : "aspect-[4/5]"
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1B0D0C]/70 via-transparent to-transparent opacity-80 transition-opacity duration-700 group-hover:opacity-100" />
                      <span className="absolute left-4 top-4 rounded-full bg-[#1B0D0C]/55 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory backdrop-blur-md">
                        {project.category}
                      </span>
                      <span className="absolute bottom-5 right-5 translate-y-3 text-[11px] font-bold uppercase tracking-[0.2em] text-gold opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                        View project →
                      </span>
                    </div>
                    <div className="mt-5 flex items-baseline justify-between gap-6">
                      <div className="flex items-baseline gap-4">
                        <span className="font-display text-sm tabular-nums text-gold">{String(index + 1).padStart(2, "0")}</span>
                        <h2 className="font-display text-[clamp(1.5rem,1.1rem+1.1vw,2.4rem)] font-light leading-tight transition-colors group-hover:text-gold">
                          {project.title}
                        </h2>
                      </div>
                      <p className="shrink-0 text-xs text-ivory/55">
                        {project.location} · {project.year}
                      </p>
                    </div>
                    <p className="mt-3 max-w-xl pl-8 text-sm leading-relaxed text-ivory/60">{project.summary}</p>
                    <p className="spec-label mt-3 pl-8 text-taupe">{project.area}</p>
                  </Link>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>

        {filtered.length === 0 ? <p className="mt-16 text-sm text-ivory/60">{emptyMessage}</p> : null}
      </div>
    </section>
  );
}
