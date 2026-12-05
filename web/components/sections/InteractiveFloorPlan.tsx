"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import Lightbox from "@/components/ui/Lightbox";
import { lockScroll } from "@/lib/scroll";
import { useIsMobile } from "@/lib/useMedia";
import type { Space } from "@/lib/spaceTypes";
import type { SectionHeading } from "@/lib/types";

const EASE = [0.22, 1, 0.36, 1] as const;

interface Room {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  void?: boolean;
  water?: boolean;
}

/** Ground floor, drawn in a 1000 × 640 plan space. */
const ROOMS: Room[] = [
  { x: 40, y: 60, w: 220, h: 200, label: "Games lounge" },
  { x: 40, y: 260, w: 220, h: 110, label: "Reserve bar" },
  { x: 40, y: 370, w: 220, h: 130, label: "Car gallery" },
  { x: 260, y: 60, w: 120, h: 240, label: "Foyer" },
  { x: 380, y: 60, w: 240, h: 60, label: "Gallery" },
  { x: 380, y: 120, w: 240, h: 180, label: "Nadumuttam", void: true },
  { x: 260, y: 300, w: 360, h: 200, label: "Grand living" },
  { x: 620, y: 60, w: 340, h: 140, label: "Master suite" },
  { x: 620, y: 200, w: 160, h: 140, label: "Library" },
  { x: 780, y: 200, w: 180, h: 150, label: "Theatre" },
  { x: 620, y: 340, w: 160, h: 160, label: "Dining" },
  { x: 780, y: 350, w: 180, h: 150, label: "Pavilion bar" },
  { x: 200, y: 530, w: 380, h: 80, label: "Lap pool", water: true },
  { x: 600, y: 522, w: 150, h: 96, label: "Gym pavilion" },
];

function Plan() {
  const draw = {
    hidden: { pathLength: 0, opacity: 0 },
    show: (i: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: { pathLength: { duration: 1.6, delay: 0.1 + i * 0.06, ease: EASE }, opacity: { duration: 0.2, delay: 0.1 + i * 0.06 } },
    }),
  };
  return (
    <motion.svg
      viewBox="0 0 1000 640"
      className="absolute inset-0 h-full w-full"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-15% 0px" }}
      aria-hidden="true"
    >
      <defs>
        <pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="10" stroke="#CD924A" strokeOpacity="0.25" strokeWidth="1" />
        </pattern>
        <pattern id="ripple" width="24" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 6 Q6 2 12 6 T24 6" fill="none" stroke="#7FB0B0" strokeOpacity="0.45" strokeWidth="1" />
        </pattern>
      </defs>

      {/* site boundary */}
      <motion.rect x={12} y={30} width={976} height={600} fill="none" stroke="#CD924A" strokeOpacity={0.25} strokeDasharray="6 6" variants={draw} custom={0} />

      {/* dimension lines */}
      <g stroke="#CD924A" strokeOpacity={0.6} fontSize={11} fill="#8B7765" fontFamily="var(--font-manrope)">
        <line x1={40} y1={44} x2={960} y2={44} />
        <line x1={40} y1={39} x2={40} y2={49} />
        <line x1={960} y1={39} x2={960} y2={49} />
        <text x={500} y={40} textAnchor="middle" stroke="none" letterSpacing="2">
          42.0 M
        </text>
        <line x1={26} y1={60} x2={26} y2={500} />
        <line x1={21} y1={60} x2={31} y2={60} />
        <line x1={21} y1={500} x2={31} y2={500} />
      </g>

      {ROOMS.map((room, i) => (
        <g key={room.label}>
          {room.void ? <rect x={room.x} y={room.y} width={room.w} height={room.h} fill="url(#hatch)" /> : null}
          {room.water ? <rect x={room.x} y={room.y} width={room.w} height={room.h} fill="#4F8C8E" fillOpacity={0.25} /> : null}
          {room.water ? <rect x={room.x} y={room.y} width={room.w} height={room.h} fill="url(#ripple)" /> : null}
          <motion.rect
            x={room.x}
            y={room.y}
            width={room.w}
            height={room.h}
            fill="none"
            stroke="#CD924A"
            strokeWidth={room.void || room.water ? 1 : 2}
            variants={draw}
            custom={i + 1}
          />
          <text
            x={room.x + 12}
            y={room.y + 22}
            fontSize={10}
            letterSpacing={2.2}
            fill="#D8C3A5"
            fillOpacity={0.75}
            fontFamily="var(--font-manrope)"
          >
            {room.label.toUpperCase()}
          </text>
        </g>
      ))}

      {/* door swings */}
      <g fill="none" stroke="#CD924A" strokeOpacity={0.55} strokeWidth={1}>
        <path d="M300 300 A40 40 0 0 1 340 260" />
        <path d="M620 250 A30 30 0 0 0 590 220" />
        <path d="M260 160 A36 36 0 0 1 296 124" />
        <path d="M780 400 A34 34 0 0 1 746 366" />
      </g>

      {/* courtyard pillars */}
      {[
        [400, 140],
        [600, 140],
        [400, 280],
        [600, 280],
      ].map(([cx, cy]) => (
        <rect key={`${cx}-${cy}`} x={cx - 6} y={cy - 6} width={12} height={12} fill="#CD924A" fillOpacity={0.8} />
      ))}

      {/* north arrow */}
      <g transform="translate(940 590)" stroke="#CD924A" fill="none">
        <circle r={16} strokeOpacity={0.5} />
        <path d="M0 -12 L5 6 L0 2 L-5 6 Z" fill="#CD924A" stroke="none" />
        <text y={-22} textAnchor="middle" fontSize={10} fill="#CD924A" stroke="none" fontFamily="var(--font-manrope)">
          N
        </text>
      </g>
    </motion.svg>
  );
}

function BottomSheet({ space, onClose, onWalk }: { space: Space; onClose: () => void; onWalk: () => void }) {
  useEffect(() => {
    const unlock = lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      unlock();
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 90 || info.velocity.y > 500) onClose();
  };
  return (
    <motion.div className="fixed inset-0 z-[95] md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-[#1B0D0C]/60" />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={space.title}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.6 }}
        onDragEnd={onDragEnd}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ duration: 0.55, ease: [0.32, 0.72, 0, 1] }}
        className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-ivory pb-[max(1.5rem,env(safe-area-inset-bottom))] text-chocolate"
      >
        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-chocolate/25" />
        <div className="p-5">
          <img src={space.image} alt={space.alt} className="aspect-[16/9] w-full rounded-sm object-cover" />
          <p className="spec-label mt-4 text-olive">{space.tags.join(" · ")}</p>
          <h3 className="mt-2 font-display text-3xl font-light leading-tight">{space.title}</h3>
          <p className="mt-1 text-sm text-taupe">
            {space.areaSqft.toLocaleString("en-IN")} sq ft · {space.dimensions}
          </p>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {space.materials.slice(0, 4).map((m) => (
              <li key={m.label}>
                <span className="spec-label block text-gold-deep">{m.label}</span>
                {m.value}
              </li>
            ))}
          </ul>
          <button type="button" onClick={onWalk} className="tap-44 mt-5 w-full rounded-full bg-chocolate px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-ivory">
            Walk through this space →
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function InteractiveFloorPlan({
  heading,
  note,
  spaces,
}: {
  heading: SectionHeading;
  note: string;
  spaces: Space[];
}) {
  const mobile = useIsMobile();
  const [hovered, setHovered] = useState<number | null>(null);
  const [sheet, setSheet] = useState<number | null>(null);
  const [walk, setWalk] = useState<number | null>(null);

  const activate = (i: number) => {
    if (mobile) setSheet(i);
    else setWalk(i);
  };

  const preview = hovered !== null ? spaces[hovered] : null;

  return (
    <section data-nav-theme="dark" id="blueprint" className="relative overflow-hidden bg-chocolate py-[clamp(5rem,10vw,9rem)] text-ivory">
      <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-70" />
      <div className="container-x relative">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="spec-label text-gold">{heading.eyebrow}</p>
            <h2 className="text-display-md mt-4 font-display font-light">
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
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm leading-relaxed text-ivory/70">{heading.body}</p>
            <p className="spec-label mt-4 text-taupe">{note}</p>
          </div>
        </div>

        <div className="mt-12 overflow-x-auto pb-2 md:overflow-visible">
          <div className="relative mx-auto aspect-[1000/640] w-full min-w-[640px] max-w-6xl">
            <Plan />
            {spaces.map((space, i) => (
              <button
                key={space.slug}
                type="button"
                onClick={() => activate(i)}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered((h) => (h === i ? null : h))}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered((h) => (h === i ? null : h))}
                aria-label={`${space.title} — ${space.areaSqft} sq ft`}
                data-cursor="View"
                className="group absolute z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
                style={{ left: `${space.planX}%`, top: `${space.planY}%` }}
              >
                <span className="animate-hotspot absolute h-6 w-6 rounded-full border border-gold" style={{ animationDelay: `${i * 0.18}s` }} />
                <span className={`relative h-3 w-3 rounded-full border-2 border-chocolate bg-gold transition-transform duration-300 group-hover:scale-150 ${hovered === i ? "scale-150" : ""}`} />
                <span className="sr-only">{space.shortTitle}</span>
              </button>
            ))}

            {/* desktop preview card */}
            <AnimatePresence>
              {preview && !mobile ? (
                <motion.div
                  key={preview.slug}
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="pointer-events-none absolute z-20 w-72 overflow-hidden rounded-sm bg-ivory text-chocolate shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]"
                  style={
                    preview.planX > 62
                      ? { right: `${100 - preview.planX + 2}%`, top: `${Math.min(preview.planY, 52)}%` }
                      : { left: `${preview.planX + 2}%`, top: `${Math.min(preview.planY, 52)}%` }
                  }
                >
                  <img src={preview.image.replace("-1280.webp", "-640.webp")} alt="" className="aspect-[16/10] w-full object-cover" />
                  <div className="p-4">
                    <p className="spec-label text-olive">{preview.tags[0]}</p>
                    <p className="mt-1 font-display text-xl leading-tight">{preview.title}</p>
                    <p className="mt-1 text-xs text-taupe">
                      {preview.areaSqft.toLocaleString("en-IN")} sq ft · {preview.dimensions}
                    </p>
                    <p className="mt-3 border-t border-line pt-3 text-xs text-chocolate/80">
                      {preview.materials
                        .slice(0, 2)
                        .map((m) => m.value)
                        .join(" · ")}
                    </p>
                    <p className="spec-label mt-3 text-gold-deep">Click to walk through →</p>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        {/* legend / accessible list */}
        <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3 lg:grid-cols-6">
          {spaces.map((space, i) => (
            <li key={space.slug}>
              <button
                type="button"
                onClick={() => activate(i)}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                className="tap-44 flex w-full items-center gap-3 border-b border-gold/15 py-2 text-left text-[13px] text-ivory/80 transition-colors hover:text-gold"
              >
                <span className="font-display text-xs tabular-nums text-gold">{String(i + 1).padStart(2, "0")}</span>
                {space.shortTitle}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {sheet !== null ? (
          <BottomSheet
            space={spaces[sheet]}
            onClose={() => setSheet(null)}
            onWalk={() => {
              const i = sheet;
              setSheet(null);
              setWalk(i);
            }}
          />
        ) : null}
      </AnimatePresence>
      <AnimatePresence>{walk !== null ? <Lightbox spaces={spaces} index={walk} onClose={() => setWalk(null)} /> : null}</AnimatePresence>
    </section>
  );
}
