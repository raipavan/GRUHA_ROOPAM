import Link from "next/link";
import { getSiteSettings } from "@/lib/strapi";

export default async function NotFound() {
  const settings = await getSiteSettings();

  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden bg-ivory pt-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(205,146,74,0.14),transparent_60%)]" />
      <div className="container-x relative">
        <p className="eyebrow">{settings.notFoundEyebrow}</p>
        <h1 className="mt-5 max-w-2xl font-display text-5xl leading-[0.98] text-chocolate md:text-7xl">
          {settings.notFoundTitle}
        </h1>
        <p className="mt-6 max-w-md text-sm leading-relaxed text-taupe-deep">
          {settings.notFoundBody}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn-solid">
            Back home
          </Link>
          <Link href="/projects" className="btn-ghost">
            View projects
          </Link>
        </div>
      </div>
    </section>
  );
}
