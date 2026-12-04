"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "@/components/brand/Logo";
import { cn } from "@/lib/cn";
import { lockScroll } from "@/lib/scroll";
import type { NavLink } from "@/lib/types";

type Theme = "dark" | "light";

/** Magnetic pull for the primary CTA (fine pointers only). */
function MagneticLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (event.clientX - (rect.left + rect.width / 2)) * 0.28;
      const y = (event.clientY - (rect.top + rect.height / 2)) * 0.38;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    const onLeave = () => {
      el.style.transform = "translate3d(0,0,0)";
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <Link
      ref={ref}
      href={href}
      className={cn("transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]", className)}
    >
      {children}
    </Link>
  );
}

export default function Nav({
  brandName,
  phone,
  email,
  links,
  ctaLabel,
  ctaHref,
  city,
}: {
  brandName: string;
  phone: string;
  email?: string;
  links: NavLink[];
  ctaLabel: string;
  ctaHref: string;
  city: string;
}) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  // Which surface is under the header? Sections declare `data-nav-theme`.
  useEffect(() => {
    let raf = 0;
    const sample = () => {
      raf = 0;
      setScrolled(window.scrollY > 24);
      const stack = document.elementsFromPoint(window.innerWidth / 2, 44);
      let next: Theme = "light";
      for (const el of stack) {
        if (el.closest("header[data-site-header]")) continue;
        const owner = el.closest<HTMLElement>("[data-nav-theme]");
        if (owner) {
          next = owner.dataset.navTheme === "dark" ? "dark" : "light";
          break;
        }
      }
      setTheme(next);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sample);
    };
    sample();
    const settle = window.setTimeout(sample, 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const close = useCallback(() => {
    setOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  // Drawer: lock scroll, Escape to close, keep focus inside.
  useEffect(() => {
    if (!open) return;
    const unlock = lockScroll();
    const drawer = drawerRef.current;
    const focusables = () =>
      Array.from(drawer?.querySelectorAll<HTMLElement>("a, button") ?? []).filter(
        (el) => !el.hasAttribute("disabled"),
      );
    window.setTimeout(() => focusables()[1]?.focus(), 50);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      unlock();
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const dark = theme === "dark";
  const tel = `tel:${phone.replace(/\s+/g, "")}`;

  return (
    <>
      <header
        data-site-header=""
        className={cn(
          "fixed inset-x-0 top-0 z-[65] transition-[background-color,border-color,backdrop-filter,color] duration-500",
          dark
            ? scrolled
              ? "border-b border-gold/15 bg-chocolate/55 text-ivory backdrop-blur-md"
              : "border-b border-transparent bg-transparent text-ivory"
            : "border-b border-line bg-ivory/90 text-chocolate backdrop-blur-md",
        )}
      >
        <div className="container-x flex h-[72px] items-center justify-between md:h-20">
          <Link href="/" aria-label={`${brandName} — home`} className="tap-44 flex items-center">
            <Logo
              brandName={brandName}
              className={dark ? "text-gold" : "text-chocolate"}
              markClassName="h-7 md:h-8"
              wordmarkClassName={cn("text-[8.5px] md:text-[9.5px]", dark ? "text-gold" : "text-gold-deep")}
            />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-10 lg:flex">
            {links.map((link) => {
              const active =
                !link.external && (pathname === link.href || pathname.startsWith(`${link.href}/`));
              return (
                <Link
                  key={`${link.href}-${link.label}`}
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noreferrer" : undefined}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "link-line text-[12px] font-medium uppercase tracking-[0.22em] transition-colors",
                    active ? "text-gold" : dark ? "text-ivory/85 hover:text-gold" : "text-chocolate/80 hover:text-gold-deep",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 md:gap-4">
            <MagneticLink
              href={ctaHref || "/contact"}
              className="hidden items-center gap-3 rounded-full bg-gold px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-chocolate shadow-[0_10px_30px_-12px_rgba(205,146,74,0.8)] hover:bg-gold-bright md:inline-flex"
            >
              {ctaLabel || "Book Private Viewing"}
              <span aria-hidden="true">→</span>
            </MagneticLink>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="site-drawer"
              className="tap-44 flex flex-col items-end justify-center gap-[7px] px-2 lg:hidden"
            >
              <span className={cn("h-px w-7", dark ? "bg-ivory" : "bg-chocolate")} />
              <span className="h-px w-5 bg-gold" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="site-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="blueprint-grid fixed inset-0 z-[90] flex flex-col bg-chocolate text-ivory lg:hidden"
          >
            <div className="container-x flex h-[72px] items-center justify-between border-b border-gold/15">
              <Link href="/" onClick={close} aria-label={`${brandName} — home`} className="tap-44 flex items-center">
                <Logo brandName={brandName} markClassName="h-7" wordmarkClassName="text-[8.5px]" />
              </Link>
              <button
                type="button"
                onClick={close}
                aria-label="Close menu"
                className="tap-44 relative grid place-items-center"
              >
                <span className="absolute h-px w-7 rotate-45 bg-ivory" />
                <span className="absolute h-px w-7 -rotate-45 bg-gold" />
              </button>
            </div>

            <nav aria-label="Mobile" className="container-x flex flex-1 flex-col justify-center">
              {links.map((link, index) => (
                <div key={`${link.href}-${link.label}`} className="overflow-hidden border-b border-gold/15">
                  <motion.div
                    initial={{ y: "110%" }}
                    animate={{ y: "0%" }}
                    transition={{ delay: 0.3 + index * 0.07, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={link.href}
                      onClick={close}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noreferrer" : undefined}
                      className="flex items-baseline gap-4 py-4 font-display text-[clamp(2.2rem,9vw,3.4rem)] leading-none text-ivory"
                    >
                      <span className="font-sans text-[11px] tabular-nums tracking-[0.2em] text-gold">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {link.label}
                    </Link>
                  </motion.div>
                </div>
              ))}
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65, duration: 0.6 }}
              className="container-x flex flex-col gap-4 pb-[max(2.5rem,env(safe-area-inset-bottom))]"
            >
              <Link
                href={ctaHref || "/contact"}
                onClick={close}
                className="tap-44 flex items-center justify-between rounded-full bg-gold px-6 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-chocolate"
              >
                {ctaLabel || "Book Private Viewing"}
                <span aria-hidden="true">→</span>
              </Link>
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-ivory/70">
                <a href={tel} className="tap-44 inline-flex items-center">
                  {phone}
                </a>
                {email ? (
                  <a href={`mailto:${email}`} className="tap-44 inline-flex items-center">
                    {email}
                  </a>
                ) : null}
                <span className="spec-label text-gold">{city}</span>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
