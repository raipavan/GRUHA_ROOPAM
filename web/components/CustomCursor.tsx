"use client";

import { useEffect, useRef } from "react";
import { DESKTOP_QUERY, REDUCED_QUERY } from "@/lib/useMedia";

/**
 * Architectural gold cursor (desktop + fine pointer only). A dot tracks the
 * pointer exactly; a hairline ring follows with a lerp and morphs into a
 * labelled pill over any element carrying `data-cursor="explore|drag|view…"`.
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const reduced = window.matchMedia(REDUCED_QUERY);
    if (!desktop.matches || reduced.matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!dot || !ring || !label) return;

    const html = document.documentElement;
    html.classList.add("has-cursor");

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { ...pos };
    let visible = false;
    let raf = 0;
    let mode: "idle" | "link" | "label" = "idle";

    const apply = () => {
      ring.dataset.mode = mode;
    };

    const tick = () => {
      ringPos.x += (pos.x - ringPos.x) * 0.18;
      ringPos.y += (pos.y - ringPos.y) * 0.18;
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pos.x = event.clientX;
      pos.y = event.clientY;
      if (!visible) {
        visible = true;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
      }
    };

    const onOver = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const labelled = target?.closest<HTMLElement>("[data-cursor]");
      if (labelled) {
        label.textContent = labelled.dataset.cursor ?? "";
        mode = "label";
      } else if (target?.closest("a, button, [role='button'], summary, label")) {
        mode = "link";
      } else {
        mode = "idle";
      }
      apply();
    };

    const onLeave = () => {
      visible = false;
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    };

    const onDown = () => ring.classList.add("scale-90");
    const onUp = () => ring.classList.remove("scale-90");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);

    return () => {
      cancelAnimationFrame(raf);
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[150] hidden lg:block">
      <div
        ref={dotRef}
        className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-gold opacity-0 mix-blend-normal"
      />
      <div
        ref={ringRef}
        data-mode="idle"
        className="group absolute left-0 top-0 flex items-center justify-center opacity-0 transition-[opacity] duration-300"
      >
        <span
          className="flex h-9 min-w-9 items-center justify-center rounded-full border border-gold/70 transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)]
          group-data-[mode=link]:h-14 group-data-[mode=link]:min-w-14 group-data-[mode=link]:border-gold group-data-[mode=link]:bg-gold/10
          group-data-[mode=label]:h-[86px] group-data-[mode=label]:min-w-[86px] group-data-[mode=label]:border-gold group-data-[mode=label]:bg-gold"
        >
          <span
            ref={labelRef}
            className="hidden px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-chocolate group-data-[mode=label]:inline"
          />
        </span>
      </div>
    </div>
  );
}
