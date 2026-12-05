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
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import { useIsMobile } from "@/lib/useMedia";

const EASE = [0.22, 1, 0.36, 1] as const;

export interface ServiceGalleryItem {
  id: string;
  title: string;
  tag: string;
  src: string;
  srcSet?: string;
  alt: string;
}

function Card({
  item,
  index,
  active,
  position,
  mobile,
  onSelect,
}: {
  item: ServiceGalleryItem;
  index: number;
  active: number;
  position: MotionValue<number>;
  mobile: boolean;
  onSelect: () => void;
}) {
  const offset = useTransform(position, (p) => index - p);
  const spread = mobile ? 78 : 62;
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
      onClick={onSelect}
      aria-label={index === active ? `Open ${item.title} full screen` : `Focus ${item.title}`}
      data-cursor={index === active ? "Zoom" : "Focus"}
      className="absolute left-[11vw] top-0 h-full w-[78vw] text-left sm:left-[21vw] sm:w-[58vw] lg:left-[33vw] lg:w-[34vw]"
      style={{ x, rotateY, z, scale, opacity, zIndex, transformStyle: "preserve-3d" }}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[2px] bg-chocolate shadow-[0_40px_80px_-40px_rgba(64,34,32,0.6)]">
        <motion.img
          src={item.src}
          srcSet={item.srcSet ?? luxSrcSetFromUrl(item.src)}
          sizes="(min-width: 1024px) 36vw, 80vw"
          alt={item.alt}
          loading="lazy"
          draggable={false}
          className="absolute inset-0 h-full w-[116%] max-w-none object-cover"
          style={{ x: imgX, left: "-8%" }}
        />
        <motion.div className="absolute inset-0 bg-chocolate" style={{ opacity: shade }} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1B0D0C]/80 via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-ivory md:p-7">
          {item.tag ? (
            <span className="inline-block rounded-full bg-olive/90 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.2em]">
              {item.tag}
            </span>
          ) : null}
          <h3 className="mt-3 font-display text-[clamp(1.4rem,1rem+1.1vw,2.2rem)] font-light leading-tight">
            {item.title}
          </h3>
        </div>
      </div>
    </motion.button>
  );
}

function ImageLightbox({
  items,
  index,
  onClose,
}: {
  items: ServiceGalleryItem[];
  index: number;
  onClose: () => void;
}) {
  const [cur, setCur] = useState(index);
  const item = items[cur] ?? items[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setCur((i) => (i + 1) % items.length);
      if (e.key === "ArrowLeft") setCur((i) => (i - 1 + items.length) % items.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items.length, onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-[#1B0D0C]/92 p-4 backdrop-blur-md md:p-10"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90vh] w-full max-w-5xl flex-col gap-4"
      >
        <div className="flex items-center justify-between text-ivory">
          <div>
            <p className="spec-label text-gold">{item.tag}</p>
            <p className="mt-1 font-display text-2xl font-light">{item.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery"
            className="tap-44 rounded-full border border-ivory/25 px-4 text-xs uppercase tracking-[0.2em] text-ivory hover:border-gold hover:text-gold"
          >
            Close
          </button>
        </div>
        <div className="relative overflow-hidden rounded-[3px] bg-chocolate">
          <img
            src={item.src}
            srcSet={item.srcSet ?? luxSrcSetFromUrl(item.src)}
            sizes="90vw"
            alt={item.alt}
            className="max-h-[72vh] w-full object-contain"
          />
        </div>
        <div className="flex items-center justify-between text-ivory/75">
          <span className="spec-label">
            {String(cur + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCur((i) => (i - 1 + items.length) % items.length)}
              aria-label="Previous image"
              className="tap-44 grid place-items-center rounded-full border border-ivory/25 text-lg hover:border-gold hover:text-gold"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => setCur((i) => (i + 1) % items.length)}
              aria-label="Next image"
              className="tap-44 grid place-items-center rounded-full border border-ivory/25 text-lg hover:border-gold hover:text-gold"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function ServiceGalleryCarousel({
  eyebrow = "Work reference",
  title = "Selected executions from our sites.",
  subtitle = "Drag, scroll sideways, or tap any frame to inspect the workmanship up close.",
  watermark = "Work",
  items,
}: {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  watermark?: string;
  items: ServiceGalleryItem[];
}) {
  const mobile = useIsMobile();
  const initialIndex = items.length > 2 ? Math.floor(items.length / 2) : 0;
  const [active, setActive] = useState(initialIndex);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const raw = useMotionValue(initialIndex);
  const position = useSpring(raw, { stiffness: 170, damping: 26, mass: 0.9 });
  const dragStart = useRef(initialIndex);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const moved = useRef(false);
  const wheelLock = useRef(0);
  const last = Math.max(0, items.length - 1);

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

  // Support horizontal trackpad swipe or Shift+wheel without blocking vertical page scroll.
  const onWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.shiftKey ? event.deltaY : 0;
    if (Math.abs(horizontal) < 8) return;
    event.preventDefault();
    const now = Date.now();
    if (now - wheelLock.current < 180) return;
    wheelLock.current = now;
    const cur = Math.round(raw.get());
    goTo(cur + (horizontal > 0 ? 1 : -1));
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

  if (items.length === 0) return null;

  return (
    <section data-nav-theme="light" className="relative overflow-hidden bg-sand py-[clamp(4.5rem,9vw,8rem)] text-chocolate">
      <div
        className="pointer-events-none absolute -right-[8vw] top-8 select-none font-display text-[24vw] font-light leading-none text-chocolate/[0.05]"
        aria-hidden="true"
      >
        {watermark}
      </div>

      <div className="container-x relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="spec-label text-olive">{eyebrow}</p>
          <h2 className="text-display-md mt-4 max-w-2xl font-display font-light">
            {title.split(" ").map((word, i) => (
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
          {subtitle ? <p className="mt-4 max-w-md text-sm leading-relaxed text-chocolate/75">{subtitle}</p> : null}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => goTo(active - 1)}
            disabled={active === 0}
            aria-label="Previous image"
            className="tap-44 grid place-items-center rounded-full border border-chocolate/25 text-lg transition-colors hover:border-chocolate hover:bg-chocolate hover:text-ivory disabled:opacity-30"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            disabled={active === last}
            aria-label="Next image"
            className="tap-44 grid place-items-center rounded-full border border-chocolate/25 text-lg transition-colors hover:border-chocolate hover:bg-chocolate hover:text-ivory disabled:opacity-30"
          >
            →
          </button>
        </div>
      </div>

      <motion.div
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Work reference images — drag, swipe horizontally, or use arrow keys"
        data-cursor="Drag"
        onPanStart={onPanStart}
        onPan={onPan}
        onPanEnd={onPanEnd}
        onWheel={onWheel}
        onClickCapture={(event) => {
          if (moved.current) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        className="relative mt-12 h-[60vh] max-h-[620px] min-h-[380px] touch-pan-y select-none outline-none md:mt-16"
        style={{ perspective: mobile ? 900 : 1400 }}
      >
        {items.map((item, i) => (
          <Card
            key={item.id}
            item={item}
            index={i}
            active={active}
            position={position}
            mobile={mobile}
            onSelect={() => {
              if (moved.current) return;
              if (i === active) setLightboxIndex(i);
              else goTo(i);
            }}
          />
        ))}
      </motion.div>

      <div className="container-x mt-10 flex items-center gap-4">
        <span className="font-display text-xl tabular-nums">{String(active + 1).padStart(2, "0")}</span>
        <div className="flex flex-1 gap-1.5">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show ${item.title}`}
              className="group flex h-11 flex-1 items-center"
            >
              <span
                className={`block h-px w-full transition-colors duration-500 ${
                  i === active ? "bg-chocolate" : "bg-chocolate/20 group-hover:bg-chocolate/50"
                }`}
              />
            </button>
          ))}
        </div>
        <span className="font-display text-xl tabular-nums text-chocolate/40">
          {String(items.length).padStart(2, "0")}
        </span>
      </div>

      <AnimatePresence>
        {lightboxIndex !== null ? (
          <ImageLightbox items={items} index={lightboxIndex} onClose={() => setLightboxIndex(null)} />
        ) : null}
      </AnimatePresence>
    </section>
  );
}
