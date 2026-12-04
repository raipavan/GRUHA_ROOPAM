"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useSpring, useTransform } from "framer-motion";
import AccentText from "@/components/ui/AccentText";
import type { ShowcaseItem } from "@/lib/showcase";
import type { SectionHeading } from "@/lib/types";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/useMedia";

const EASE = [0.22, 1, 0.36, 1] as const;
const ALL = "All";

function Card({ project, number, desktop }: { project: ShowcaseItem; number: number; desktop: boolean }) {
  const portrait = project.picture.portrait;
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.7, ease: EASE }}
      className={`group relative shrink-0 snap-start ${portrait ? "w-[72vw] sm:w-[44vw] lg:w-[39vh]" : "w-[86vw] sm:w-[70vw] lg:w-[78vh]"}`}
    >
      <Link href={project.href || "/projects"} data-cursor="View" className="block">
        <div className="relative h-[58vh] overflow-hidden rounded-[2px] bg-chocolate lg:h-[52vh]">
          <img
            src={project.picture.src}
            srcSet={project.picture.srcSet}
            sizes={desktop ? (portrait ? "39vh" : "78vh") : "86vw"}
            alt={project.picture.alt}
            // The rail slides cards in with a transform, which native lazy
            // loading does not reliably notice; there are few, small images.
            loading={desktop ? "eager" : "lazy"}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B0D0C]/70 via-transparent to-transparent opacity-80 transition-opacity duration-700 group-hover:opacity-100" />
          {project.category ? (
            <span className="absolute left-4 top-4 rounded-full bg-[#1B0D0C]/55 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory backdrop-blur-md">
              {project.category}
            </span>
          ) : null}
          <span className="absolute bottom-4 right-4 translate-y-3 text-[11px] font-bold uppercase tracking-[0.2em] text-gold opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            View project →
          </span>
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-4">
            <span className="font-display text-sm tabular-nums text-gold">{String(number).padStart(2, "0")}</span>
            <h3 className="font-display text-xl font-light text-ivory md:text-2xl">{project.title}</h3>
          </div>
          <p className="shrink-0 text-xs text-ivory/55">{[project.place, project.year].filter(Boolean).join(" · ")}</p>
        </div>
        {project.area ? <p className="spec-label mt-1 pl-8 text-taupe">{project.area}</p> : null}
      </Link>
    </motion.article>
  );
}

export default function ProjectsRail({
  heading,
  categories,
  projects,
}: {
  heading: SectionHeading;
  categories: string[];
  projects: ShowcaseItem[];
}) {
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const [filter, setFilter] = useState(ALL);
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [distance, setDistance] = useState(0);
  const [count, setCount] = useState(1);

  // Only offer filters that actually have projects behind them.
  const filters = useMemo(
    () => [ALL, ...categories.filter((cat) => projects.some((p) => p.category === cat))],
    [categories, projects],
  );
  const list = useMemo(() => (filter === ALL ? projects : projects.filter((p) => p.category === filter)), [filter, projects]);

  // Horizontal travel = track width minus the viewport; the section is that much taller.
  useLayoutEffect(() => {
    if (!desktop) return;
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      setDistance(Math.max(0, track.scrollWidth - window.innerWidth));
    };
    measure();
    const t = window.setTimeout(measure, 800); // after layout animations settle
    window.addEventListener("resize", measure);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", measure);
    };
  }, [desktop, list]);

  // Progress from the section's live position (its height changes with the
  // filter, so a cached measurement would drift).
  const progress = useMotionValue(0);
  useEffect(() => {
    if (!desktop) return;
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      progress.set(travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [desktop, distance, progress]);
  const smooth = useSpring(progress, { stiffness: 120, damping: 28, mass: 0.4 });
  const x = useTransform(smooth, (v) => -v * distance);
  useMotionValueEvent(smooth, "change", (v) => {
    setCount(Math.min(list.length, Math.max(1, Math.round(v * (list.length - 1)) + 1)));
  });

  const header = (
    <div className="container-x flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="spec-label text-gold">{heading.eyebrow}</p>
        <h2 className="text-display-md mt-4 font-display font-light">
          <AccentText text={heading.title} />
        </h2>
      </div>
      {filters.length > 2 ? (
        <div className="flex flex-wrap items-center gap-x-1 gap-y-2 lg:flex-nowrap" role="tablist" aria-label="Filter projects">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`tap-44 rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors ${
                filter === f ? "bg-gold text-chocolate" : "text-ivory/60 hover:text-ivory"
              }`}
            >
              {f}
              <sup className="ml-1 text-[9px] opacity-70">
                {f === ALL ? projects.length : projects.filter((p) => p.category === f).length}
              </sup>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );

  const allLink = (
    <Link href={heading.linkHref || "/projects"} className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold hover:text-gold-bright">
      {heading.linkLabel || "All projects"} →
    </Link>
  );

  if (!desktop) {
    return (
      <section id="work" data-nav-theme="dark" className="bg-chocolate-deep py-20 text-ivory">
        {header}
        <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none]">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <Card key={`${p.title}-${i}`} project={p} number={i + 1} desktop={false} />
            ))}
          </AnimatePresence>
        </div>
        <div className="container-x mt-6">{allLink}</div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="work"
      data-nav-theme="dark"
      className="relative bg-chocolate-deep text-ivory"
      style={{ height: `calc(100vh + ${distance}px)` }}
    >
      <div className="h-screen-d sticky top-0 flex flex-col justify-center gap-7 overflow-hidden pt-16">
        <div className="pointer-events-none absolute -bottom-[4vw] right-0 select-none font-display text-[22vw] font-light leading-none text-ivory/[0.03]" aria-hidden="true">
          Work
        </div>
        {header}
        <motion.div ref={trackRef} className="flex w-max gap-8 pl-[max(4rem,6vw)] pr-[10vw]" style={{ x }}>
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <Card key={`${p.title}-${i}`} project={p} number={i + 1} desktop />
            ))}
          </AnimatePresence>
        </motion.div>
        <div className="container-x flex items-center gap-6">
          <span className="font-display text-lg tabular-nums">
            {String(count).padStart(2, "0")}
            <span className="text-ivory/40"> / {String(list.length).padStart(2, "0")}</span>
          </span>
          <div className="h-px flex-1 bg-ivory/15">
            <motion.div className="h-px origin-left bg-gold" style={{ scaleX: smooth }} />
          </div>
          {allLink}
        </div>
      </div>
    </section>
  );
}
