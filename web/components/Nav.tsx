"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/cn";

const links = [
  { href: "/projects", label: "Projects" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "Studio" },
  { href: "/contact", label: "Contact" },
];

export default function Nav({
  brandName,
  phone,
}: {
  brandName: string;
  phone: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[65] transition-all duration-500",
          scrolled
            ? "border-b border-gold/45 bg-[#402220]/98 shadow-[0_8px_32px_rgba(20,9,8,0.48)] backdrop-blur-xl"
            : "border-b border-gold/30 bg-[#402220]/94 shadow-[0_4px_24px_rgba(20,9,8,0.35)] backdrop-blur-md",
        )}
      >
        <div className="container-x flex h-20 items-center justify-between">
          <Link href="/" className="group flex flex-col items-center leading-none">
            <img
              src="/images/logo-mark-gold.png"
              alt=""
              aria-hidden="true"
              className="h-7 w-auto transition-transform duration-300 group-hover:scale-[1.03] md:h-8"
            />
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.34em] text-gold-bright md:text-[11px]">
              {brandName}
            </span>
          </Link>

          <nav className="hidden items-center gap-9 md:flex">
            {links.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "link-line text-xs font-medium uppercase tracking-[0.2em] transition-colors",
                    active ? "font-semibold text-gold-bright" : "text-ivory/90 hover:text-gold-bright",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={`tel:${phone.replace(/\s+/g, "")}`}
              className="hidden text-xs font-medium tracking-[0.14em] text-ivory/90 transition-colors hover:text-gold-bright lg:block"
            >
              {phone}
            </a>
            <Link
              href="/contact"
              className="hidden rounded-full border border-gold bg-gold px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-chocolate transition-colors hover:border-gold-bright hover:bg-gold-bright sm:inline-flex"
            >
              Let&apos;s talk
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-lg border border-gold/40 bg-chocolate-deep/60 md:hidden"
            >
              <span className="h-[2px] w-5 bg-ivory" />
              <span className="h-[2px] w-4 bg-gold-bright" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[80] flex flex-col bg-chocolate md:hidden"
          >
            <div className="container-x flex h-20 items-center justify-between border-b border-line-light">
              <Link href="/" onClick={() => setOpen(false)} className="flex flex-col items-center leading-none">
                <img src="/images/logo-mark-gold.png" alt="" aria-hidden="true" className="h-6 w-auto" />
                <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.34em] text-gold-bright">
                  {brandName}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="grid h-10 w-10 place-items-center text-2xl text-ivory"
              >
                ×
              </button>
            </div>
            <div className="container-x flex flex-1 flex-col justify-center gap-2">
              {links.map((link, index) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + index * 0.06, duration: 0.5 }}
                >
                  <Link
                    href={link.href}
                    className="block border-b border-line-light py-4 font-display text-4xl text-ivory"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </div>
            <div className="container-x flex flex-col gap-2 pb-10 text-sm text-ivory/75">
              <a href={`tel:${phone.replace(/\s+/g, "")}`}>{phone}</a>
              <span className="eyebrow-light">Hyderabad · Telangana</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
