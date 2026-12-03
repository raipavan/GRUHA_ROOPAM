import type { ReactNode } from "react";

export default function PageHeader({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-ivory pb-16 pt-32 md:pb-20 md:pt-44">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(205,146,74,0.14),transparent_60%)]" />
      <div className="container-x relative">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-5 max-w-4xl font-display text-5xl leading-[0.98] text-chocolate md:text-7xl">
          {title}
        </h1>
        {intro && (
          <p className="mt-6 max-w-xl text-sm leading-relaxed text-taupe-deep md:text-base">
            {intro}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
