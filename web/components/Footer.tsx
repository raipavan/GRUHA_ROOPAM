import Link from "next/link";
import type { SiteSettings } from "@/lib/types";

export default function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="relative border-t border-line-light bg-chocolate text-ivory">
      <div className="container-x py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex flex-col items-center leading-none">
              <img src={settings.logo || "/images/logo-mark-gold.png"} alt="" aria-hidden="true" className="h-11 w-auto" />
              <span className="mt-1.5 text-xs font-semibold uppercase tracking-[0.36em] text-gold-bright">
                {settings.brandName}
              </span>
            </Link>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/75">
              {settings.footerNote}
            </p>
            <div className="mt-8 flex items-center gap-5 text-[11px] uppercase tracking-[0.16em] text-ivory/75">
              <a href={settings.instagram} target="_blank" rel="noreferrer" className="hover:text-gold">
                Instagram
              </a>
              <a href={settings.whatsapp} target="_blank" rel="noreferrer" className="hover:text-gold">
                WhatsApp
              </a>
            </div>
          </div>

          <div className="md:col-span-2">
            <p className="eyebrow-light">{settings.footerHeadings.explore}</p>
            <ul className="mt-5 space-y-3 text-sm text-ivory/75">
              {settings.footerExploreLinks.map((item) => (
                <li key={`${item.href}-${item.label}`}>
                  <Link
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noreferrer" : undefined}
                    className="link-line hover:text-gold"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="eyebrow-light">{settings.footerHeadings.services}</p>
            <ul className="mt-5 space-y-3 text-sm text-ivory/75">
              {settings.footerServices.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="eyebrow-light">{settings.footerHeadings.contact}</p>
            <ul className="mt-5 space-y-4 text-sm text-ivory/75">
              <li>
                <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="hover:text-gold">
                  {settings.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${settings.email}`} className="hover:text-gold">
                  {settings.email}
                </a>
              </li>
              <li className="leading-relaxed">
                {settings.address}
                <br />
                {settings.city}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-line-light pt-6 text-[10px] uppercase tracking-[0.16em] text-ivory/55 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <p>{settings.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
