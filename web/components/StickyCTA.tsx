"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function StickyCTA({
  label,
  href,
}: {
  label: string;
  href: string;
}) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.querySelector<HTMLElement>(
      'section[aria-label^="Construction sequence"]',
    );
    const onScroll = () => {
      // The hero has its own CTAs and a bottom progress rail. Showing the bar
      // inside it would cover the rail, so it waits until the hero is done.
      const heroEnd = hero
        ? hero.offsetHeight - window.innerHeight
        : window.innerHeight * 0.9;
      setVisible(window.scrollY > Math.max(window.innerHeight * 0.9, heroEnd));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  if (pathname?.startsWith("/contact")) return null;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-[60] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] transition-all duration-500 md:hidden ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <Link
        href={href}
        className="flex items-center justify-between rounded-full border border-gold/50 bg-chocolate px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory shadow-[0_12px_36px_rgba(20,9,8,0.4)]"
      >
        {label}
        <span aria-hidden="true" className="text-gold-bright">
          →
        </span>
      </Link>
    </div>
  );
}
