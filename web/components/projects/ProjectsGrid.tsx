"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Project, ProjectCategory } from "@/lib/types";

const filters: Array<"All" | ProjectCategory> = ["All", "Residential", "Commercial", "Interiors"];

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
    <div className="container-x py-16 md:py-24">
      <div className="flex flex-wrap items-center gap-2">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setActive(filter)}
            className={`rounded-full border px-4 py-2 text-[10px] uppercase tracking-[0.16em] transition-colors ${
              active === filter
                ? "border-olive bg-olive text-ivory"
                : "border-line text-taupe-deep hover:border-chocolate hover:text-chocolate"
            }`}
          >
            {filter === "All" ? filterAllLabel : filter}
            <span className="ml-2 text-[9px] opacity-60">
              {filter === "All"
                ? projects.length
                : projects.filter((project) => project.category === filter).length}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-x-6 md:gap-y-16">
        <AnimatePresence mode="popLayout">
          {filtered.map((project, index) => (
            <motion.div
              key={project.slug}
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: index * 0.03 }}
            >
              <Link href={`/projects/${project.slug}`} className="group block">
                <div className="relative overflow-hidden bg-sand/40">
                  <img
                    src={project.cover}
                    alt={`${project.title} in ${project.location}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-chocolate-deep/65 via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full border border-ivory/20 bg-olive/90 px-3 py-1 text-[9px] uppercase tracking-[0.18em] text-ivory backdrop-blur">
                    {project.category}
                  </span>
                </div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-3xl text-chocolate transition-colors group-hover:text-gold-deep">
                      {project.title}
                    </h2>
                    <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-taupe">
                      {project.location} · {project.year} · {project.area}
                    </p>
                  </div>
                  <span className="mt-1 text-gold-deep transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1">
                    ↗
                  </span>
                </div>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-taupe-deep">
                  {project.summary}
                </p>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <p className="mt-16 text-sm text-taupe-deep">{emptyMessage}</p>
      )}
    </div>
  );
}
