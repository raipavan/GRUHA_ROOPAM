"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import type { Project } from "@/lib/types";

export default function Interiors({
  eyebrow,
  title,
  body,
  scrollHint,
  projects,
}: {
  eyebrow: string;
  title: string;
  body: string;
  scrollHint: string;
  projects: Project[];
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const items = projects.slice(0, 5);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
      const syncHeight = () => {
        section.style.height = `${window.innerHeight + distance()}px`;
      };

      syncHeight();
      ScrollTrigger.addEventListener("refreshInit", syncHeight);
      window.addEventListener("resize", syncHeight);

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.25,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", syncHeight);
        window.removeEventListener("resize", syncHeight);
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track, { clearProps: "transform" });
        section.style.height = "";
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative overflow-x-clip border-t border-chocolate/15 bg-sand">
      <div className="flex min-h-[72vh] flex-col justify-center py-20 lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden lg:py-0">
        <div className="container-x flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-chocolate">
              <span className="h-1.5 w-1.5 rounded-full bg-olive" />
              {eyebrow}
            </p>
            <h2 className="mt-5 max-w-xl font-display text-4xl leading-[1.02] text-chocolate md:text-6xl">
              {title}
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-chocolate/80">{body}</p>
        </div>

        <div
          ref={trackRef}
          className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:px-10 lg:mt-14 lg:overflow-visible lg:px-0 lg:pl-[max(1.25rem,calc((100vw-90rem)/2+2.5rem))]"
        >
          {items.map((project, index) => (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              className="group w-[76vw] shrink-0 snap-start sm:w-[58vw] md:w-[44vw] lg:w-[31vw] xl:w-[27vw]"
            >
              <div className="relative overflow-hidden bg-chocolate/10">
                <img
                  src={project.gallery[index % project.gallery.length] ?? project.cover}
                  srcSet={luxSrcSetFromUrl(
                    project.gallery[index % project.gallery.length] ?? project.cover,
                  )}
                  sizes="(min-width: 1280px) 27vw, (min-width: 1024px) 31vw, (min-width: 768px) 44vw, 76vw"
                  alt={`Interior of ${project.title}`}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-chocolate-deep/75 via-transparent to-transparent opacity-85 transition-opacity duration-500 group-hover:opacity-95" />
                <span className="absolute left-4 top-4 text-[10px] uppercase tracking-[0.2em] text-ivory/90">
                  {String(index + 1).padStart(2, "0")} / {project.category}
                </span>
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gold transition-transform duration-700 ease-out group-hover:scale-x-100" />
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between">
                  <div>
                    <p className="font-display text-2xl text-ivory">{project.title}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-ivory/75">
                      {project.location}
                    </p>
                  </div>
                  <span className="text-gold transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1">
                    ↗
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="container-x mt-6 hidden items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-chocolate/75 lg:flex">
          <span className="h-px w-10 bg-olive" />
          {scrollHint}
        </div>
      </div>
    </section>
  );
}
