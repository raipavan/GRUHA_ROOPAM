"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import type { BlogCategory, BlogPost } from "@/lib/types";

const EASE = [0.22, 1, 0.36, 1] as const;

function formatDate(raw: string): string {
  if (!raw) return "";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function BlogGrid({
  posts,
  filterAllLabel = "All",
  emptyMessage = "No articles in this category yet.",
}: {
  posts: BlogPost[];
  filterAllLabel?: string;
  emptyMessage?: string;
}) {
  const [active, setActive] = useState<"All" | BlogCategory>("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category)));
    return ["All" as const, ...unique];
  }, [posts]);

  const filtered = useMemo(
    () => (active === "All" ? posts : posts.filter((post) => post.category === active)),
    [active, posts],
  );

  const featured = active === "All" ? filtered.find((p) => p.featured) ?? filtered[0] : undefined;
  const rest = featured ? filtered.filter((p) => p.slug !== featured.slug) : filtered;

  return (
    <section data-nav-theme="light" className="bg-ivory py-[clamp(4rem,8vw,7rem)] text-chocolate">
      <div className="container-x">
        <div className="flex flex-col gap-6 border-b border-chocolate/15 pb-8 md:flex-row md:items-end md:justify-between">
          <p className="font-display text-[clamp(1.6rem,1.2rem+1.2vw,2.4rem)] font-light">
            {String(filtered.length).padStart(2, "0")}{" "}
            <span className="text-chocolate/50">{filtered.length === 1 ? "article" : "articles"}</span>
          </p>
          <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Filter articles">
            {categories.map((category) => {
              const count =
                category === "All" ? posts.length : posts.filter((p) => p.category === category).length;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active === category}
                  onClick={() => setActive(category)}
                  className={`tap-44 rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors ${
                    active === category
                      ? "bg-chocolate text-ivory"
                      : "text-chocolate/65 hover:text-gold-deep"
                  }`}
                >
                  {category === "All" ? filterAllLabel : category}
                  <sup className="ml-1 text-[9px] opacity-70">{count}</sup>
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="py-20 text-center font-display text-2xl font-light text-chocolate/65">{emptyMessage}</p>
        ) : null}

        {featured ? (
          <article className="mt-12 border-b border-chocolate/15 pb-14">
            <Link
              href={`/blog/${featured.slug}`}
              data-cursor="Read"
              className="group grid items-center gap-8 lg:grid-cols-12 lg:gap-12"
            >
              <div className="relative overflow-hidden rounded-[3px] bg-chocolate lg:col-span-7">
                <img
                  src={featured.coverImage}
                  srcSet={luxSrcSetFromUrl(featured.coverImage)}
                  sizes="(min-width: 1024px) 55vw, 92vw"
                  alt={featured.coverAlt || featured.title}
                  className="aspect-[16/10] w-full object-cover transition-transform duration-[1.8s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]"
                />
                <span className="absolute left-4 top-4 rounded-full bg-chocolate/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold backdrop-blur-md">
                  Featured · {featured.category}
                </span>
              </div>
              <div className="lg:col-span-5">
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-olive">
                  <span>{formatDate(featured.publishedDate)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{featured.readTime}</span>
                </div>
                <h2 className="mt-4 font-display text-[clamp(1.9rem,1.3rem+1.8vw,3.1rem)] font-light leading-[1.08] tracking-[-0.02em] transition-colors group-hover:text-gold-deep">
                  {featured.title}
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-chocolate/75">{featured.excerpt}</p>
                <div className="mt-6 flex items-center justify-between border-t border-chocolate/10 pt-5">
                  <div>
                    <p className="text-sm font-medium text-chocolate">{featured.author}</p>
                    <p className="spec-label mt-0.5 text-taupe">{featured.authorRole}</p>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-deep transition-transform duration-300 group-hover:translate-x-1">
                    Read article →
                  </span>
                </div>
              </div>
            </Link>
          </article>
        ) : null}

        {rest.length > 0 ? (
          <div className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {rest.map((post, index) => (
                <motion.article
                  key={post.slug}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.6, ease: EASE, delay: index * 0.04 }}
                  className="flex flex-col"
                >
                  <Link href={`/blog/${post.slug}`} data-cursor="Read" className="group flex h-full flex-col">
                    <div className="relative overflow-hidden rounded-[2px] bg-chocolate">
                      <img
                        src={post.coverImage}
                        srcSet={luxSrcSetFromUrl(post.coverImage)}
                        sizes="(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 92vw"
                        alt={post.coverAlt || post.title}
                        loading="lazy"
                        className="aspect-[16/11] w-full object-cover transition-transform duration-[1.8s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.05]"
                      />
                      <span className="absolute left-3.5 top-3.5 rounded-full bg-chocolate/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory backdrop-blur-md">
                        {post.category}
                      </span>
                    </div>
                    <div className="mt-5 flex flex-wrap items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-olive">
                      <span>{formatDate(post.publishedDate)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-light leading-[1.15] tracking-[-0.015em] transition-colors group-hover:text-gold-deep">
                      {post.title}
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-chocolate/70">{post.excerpt}</p>
                    <div className="mt-5 flex items-center justify-between border-t border-chocolate/10 pt-4 text-xs">
                      <span className="text-chocolate/75">{post.author}</span>
                      <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-deep transition-transform duration-300 group-hover:translate-x-1">
                        Read →
                      </span>
                    </div>
                  </Link>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        ) : null}
      </div>
    </section>
  );
}
