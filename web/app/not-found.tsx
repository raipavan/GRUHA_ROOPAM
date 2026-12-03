import Link from "next/link";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden bg-ivory pt-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(205,146,74,0.14),transparent_60%)]" />
      <div className="container-x relative">
        <p className="eyebrow">404</p>
        <h1 className="mt-5 max-w-2xl font-display text-5xl leading-[0.98] text-chocolate md:text-7xl">
          This room doesn&apos;t exist yet.
        </h1>
        <p className="mt-6 max-w-md text-sm leading-relaxed text-taupe-deep">
          The page you were looking for has moved or never made it off the drawing board.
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
