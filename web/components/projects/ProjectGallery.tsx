"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function ProjectGallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (active === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowRight") setActive((current) => (current === null ? 0 : (current + 1) % images.length));
      if (event.key === "ArrowLeft")
        setActive((current) => (current === null ? 0 : (current - 1 + images.length) % images.length));
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [active, images.length]);

  return (
    <>
      <div className="grid gap-3 md:grid-cols-2 md:gap-4">
        {images.map((src, index) => (
          <button
            key={`${src}-${index}`}
            type="button"
            onClick={() => setActive(index)}
            className={`group relative overflow-hidden bg-sand/40 ${
              index === 0 ? "md:col-span-2" : ""
            }`}
            aria-label={`Open image ${index + 1} of ${title}`}
          >
            <img
              src={src}
              alt={`${title} — view ${index + 1}`}
              loading="lazy"
              className={`w-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.03] ${
                index === 0 ? "aspect-[16/9]" : "aspect-[4/3]"
              }`}
            />
            <span className="absolute inset-0 bg-chocolate/0 transition-colors duration-500 group-hover:bg-chocolate/15" />
          </button>
        ))}
      </div>

      <AnimatePresence>
        {active !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-chocolate-deep/95 p-4 backdrop-blur-sm md:p-10"
            onClick={() => setActive(null)}
          >
            <button
              type="button"
              onClick={() => setActive(null)}
              aria-label="Close gallery"
              className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-line-light text-xl text-ivory hover:border-gold"
            >
              ×
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setActive((current) => (current === null ? 0 : (current - 1 + images.length) % images.length));
              }}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line-light text-ivory hover:border-gold md:left-6"
            >
              ←
            </button>
            <motion.img
              key={active}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              src={images[active]}
              alt={`${title} — enlarged view ${active + 1}`}
              className="max-h-[86vh] max-w-full object-contain"
              onClick={(event) => event.stopPropagation()}
            />
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setActive((current) => (current === null ? 0 : (current + 1) % images.length));
              }}
              aria-label="Next image"
              className="absolute right-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line-light text-ivory hover:border-gold md:right-6"
            >
              →
            </button>
            <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.2em] text-ivory/75">
              {active + 1} / {images.length}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
