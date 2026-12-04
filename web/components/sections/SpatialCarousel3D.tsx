"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "framer-motion";
import Lightbox from "@/components/ui/Lightbox";
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import { useIsMobile } from "@/lib/useMedia";
import type { Space } from "@/lib/spaceTypes";
import type { SectionHeading } from "@/lib/types";

const EASE = [0.22, 1, 0.36, 1] as const;

function Card({
  space,
  index,
  position,
  mobile,
  onOpen,
}: {
  space: Space;
  index: number;
  position: MotionValue<number>;
  mobile: boolean;
  onOpen: () => void;
}) {
  const offset = useTransform(position, (p) => index - p);
  const spread = mobile ? 78 : 62; // % of card width between neighbours
  const x = useTransform(offset, (o) => `${o * spread}%`);
  const rotateY = useTransform(offset, (o) => Math.max(-55, Math.min(55, -o * (mobile ? 28 : 38))));
  const z = useTransform(offset, (o) => -Math.abs(o) * (mobile ? 160 : 260));
  const scale = useTransform(offset, (o) => 1 - Math.min(Math.abs(o), 3) * 0.06);
  const opacity = useTransform(offset, (o) => (Math.abs(o) > 2.6 ? 0 : 1 - Math.abs(o) * 0.18));
  const zIndex = useTransform(offset, (o) => 100 - Math.round(Math.abs(o) * 10));
  const shade = useTransform(offset, (o) => Math.min(0.6, Math.abs(o) * 0.28));
  const imgX = useTransform(offset, (o) => `${o * -8}%`);

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={`Open ${space.title}`}
      data-cursor="View space"
      className="absolute left-[11vw] top-0 h-full w-[78vw] text-left sm:left-[21vw] sm:w-[58vw] lg:left-[33vw] lg:w-[34vw]"
      style={{ x, rotateY, z, scale, opacity, zIndex, transformStyle: "preserve-3d" }}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[2px] bg-chocolate shadow-[0_40px_80px_-40px_rgba(64,34,32,0.6)]">
        <motion.img
          src={space.image}
          srcSet={luxSrcSetFromUrl(space.image)}
          sizes="(min-width: 1024px) 36vw, 80vw"
          alt={space.alt}
          loading="lazy"
          draggable={false}
          className="absolute inset-0 h-full w-[116%] max-w-none object-cover"
          style={{ x: imgX, left: "-8%" }}
        />
        <motion.div className="absolute inset-0 bg-chocolate" style={{ opacity: shade }} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1B0D0C]/85 via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-ivory md:p-7">
          <div className="flex flex-wrap gap-2">
            {space.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-olive/90 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.2em]">
                {tag}
              </span>
            ))}
          </div>
          <h3 className="mt-3 font-display text-[clamp(1.6rem,1rem+1.4vw,2.6rem)] font-light leading-none">{space.title}</h3>
          <p className="mt-2 text-xs text-ivory/70">
            {space.areaSqft.toLocaleString("en-IN")} sq ft · {space.dimensions}
          </p>
        </div>
      </div>
    </motion.button>
  );
}

export default function SpatialCarousel3D({ heading, spaces }: { heading: SectionHeading; spaces: Space[] }) {
  const mobile = useIsMobile();
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const raw = useMotionValue(0);
  const position = useSpring(raw, { stiffness: 170, damping: 26, mass: 0.9 });
  const dragStart = useRef(0);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const moved = useRef(false);
  const last = spaces.length - 1;

  useMotionValueEvent(position, "change", (p) => {
    const next = Math.max(0, Math.min(last, Math.round(p)));
    setActive((cur) => (cur === next ? cur : next));
  });

  const goTo = (i: number) => raw.set(Math.max(0, Math.min(last, i)));

  const onPanStart = () => {
    dragStart.current = raw.get();
    moved.current = false;
  };
  const onPan = (_: unknown, info: PanInfo) => {
    const width = stageRef.current?.clientWidth ?? 1000;
    if (Math.abs(info.offset.x) > 6) moved.current = true;
    raw.set(Math.max(-0.4, Math.min(last + 0.4, dragStart.current - (info.offset.x / width) * (mobile ? 1.6 : 2.6))));
  };
  const onPanEnd = (_: unknown, info: PanInfo) => {
    const width = stageRef.current?.clientWidth ?? 1000;
    const projected = raw.get() - (info.velocity.x / width) * 0.35;
    animate(raw, Math.max(0, Math.min(last, Math.round(projected))), { type: "spring", stiffness: 200, damping: 30 });
  };

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") goTo(Math.round(raw.get()) + 1);
      if (event.key === "ArrowLeft") goTo(Math.round(raw.get()) - 1);
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  });

  return (
    <section data-nav-theme="light" id="lifestyle" className="relative overflow-hidden bg-sand py-[clamp(5rem,10vw,9rem)] text-chocolate">
      <div className="pointer-events-none absolute -right-[10vw] top-10 select-none font-display text-[26vw] font-light leading-none text-chocolate/[0.05]" aria-hidden="true">
        Live
      </div>
      <div className="container-x relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="spec-label text-olive">{heading.eyebrow}</p>
          <h2 className="text-display-md mt-4 max-w-2xl font-display font-light">
            {heading.title.split(" ").map((word, i) => (
              <span key={`${word}-${i}`} className="mask-line">
                <motion.span
                  initial={{ y: "105%" }}
                  whileInView={{ y: "0%" }}
                  viewport={{ once: true, margin: "-15% 0px" }}
                  transition={{ duration: 0.9, delay: i * 0.05, ease: EASE }}
                >
                  {word}&nbsp;
                </motion.span>
              </span>
            ))}
          </h2>
          {heading.body ? <p className="mt-4 max-w-md text-sm leading-relaxed text-chocolate/75">{heading.body}</p> : null}
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous zone" className="tap-44 grid place-items-center rounded-full border border-chocolate/25 text-lg transition-colors hover:border-chocolate hover:bg-chocolate hover:text-ivory disabled:opacity-30">
            ←
          </button>
          <button type="button" onClick={() => goTo(active + 1)} disabled={active === last} aria-label="Next zone" className="tap-44 grid place-items-center rounded-full border border-chocolate/25 text-lg transition-colors hover:border-chocolate hover:bg-chocolate hover:text-ivory disabled:opacity-30">
            →
          </button>
        </div>
      </div>

      <motion.div
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Lifestyle zones — drag or use arrow keys"
        data-cursor="Drag"
        onPanStart={onPanStart}
        onPan={onPan}
        onPanEnd={onPanEnd}
        onClickCapture={(event) => {
          if (moved.current) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        className="relative mt-12 h-[62vh] max-h-[640px] min-h-[380px] touch-pan-y select-none outline-none md:mt-16"
        style={{ perspective: mobile ? 900 : 1400 }}
      >
        {spaces.map((space, i) => (
          <Card key={space.slug} space={space} index={i} position={position} mobile={mobile} onOpen={() => (moved.current ? null : setOpen(i))} />
        ))}
      </motion.div>

      <div className="container-x mt-10 flex items-center gap-4">
        <span className="font-display text-xl tabular-nums">{String(active + 1).padStart(2, "0")}</span>
        <div className="flex flex-1 gap-1.5">
          {spaces.map((s, i) => (
            <button
              key={s.slug}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to ${s.shortTitle}`}
              className="group flex h-11 flex-1 items-center"
            >
              <span className={`block h-px w-full transition-colors duration-500 ${i === active ? "bg-chocolate" : "bg-chocolate/20 group-hover:bg-chocolate/50"}`} />
            </button>
          ))}
        </div>
        <span className="font-display text-xl tabular-nums text-chocolate/40">{String(spaces.length).padStart(2, "0")}</span>
      </div>

      <AnimatePresence>{open !== null ? <Lightbox spaces={spaces} index={open} onClose={() => setOpen(null)} /> : null}</AnimatePresence>
    </section>
  );
}
