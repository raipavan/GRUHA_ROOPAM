import type { Metadata } from "next";
import { JsonLd } from "@/components/ConnectedSeoHead";
import PageHeader from "@/components/PageHeader";
import ContactForm from "@/components/contact/ContactForm";
import AccentText from "@/components/ui/AccentText";
import { buildPageJsonLd, buildPageMetadata } from "@/lib/seo";
import { getContactPage, getPageHero, getSiteSettings } from "@/lib/strapi";

export const revalidate = 15;

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([getContactPage(), getSiteSettings()]);
  return buildPageMetadata({
    seo: page.seo,
    settings,
    path: "/contact",
    fallbackTitle: "Contact",
    fallbackDescription:
      "Start a project with Griha Roopam. Tell us about your site, budget and how you want to live.",
  });
}

export default async function ContactPage() {
  const [page, settings, hero] = await Promise.all([getContactPage(), getSiteSettings(), getPageHero("contact-page")]);

  const details = [
    { label: "Call", value: settings.phone, href: `tel:${settings.phone.replace(/\s+/g, "")}` },
    { label: "Email", value: settings.email, href: `mailto:${settings.email}` },
    { label: "Studio", value: `${settings.address}, ${settings.city}` },
    { label: "Hours", value: settings.hours },
  ];

  const jsonLd = buildPageJsonLd({
    seo: page.seo,
    settings,
    path: "/contact",
    title: page.seo?.seoTitle || page.seo?.metaTitle || "Contact",
    description: page.seo?.seoDescription || page.seo?.metaDescription || page.intro,
    image: hero.src,
    defaultSchemaType: "LocalBusiness",
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHeader eyebrow={page.eyebrow} title={page.seo?.h1Heading || page.title} intro={page.intro} picture={hero} />

      <section className="grid lg:grid-cols-12">
        {/* the studio, on chocolate */}
        <aside data-nav-theme="dark" className="relative overflow-hidden bg-chocolate-deep px-5 py-16 text-ivory md:px-10 md:py-20 lg:col-span-5 lg:px-[max(2.5rem,4vw)] lg:py-24">
          <div className="blueprint-grid-dark pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
          <div className="relative">
            <p className="spec-label text-gold">{page.studioEyebrow}</p>
            <p className="mt-5 max-w-sm font-display text-[clamp(1.8rem,1.3rem+1.4vw,2.8rem)] font-light leading-[1.08]">
              <AccentText text={page.studioHeading} />
            </p>

            <dl className="mt-12 border-t border-ivory/15">
              {details.map((item) => (
                <div key={item.label} className="grid grid-cols-[6rem_1fr] items-baseline gap-4 border-b border-ivory/15 py-5">
                  <dt className="spec-label text-ivory/50">{item.label}</dt>
                  <dd className="text-[15px] leading-relaxed">
                    {item.href ? (
                      <a href={item.href} className="text-ivory transition-colors hover:text-gold">
                        {item.value}
                      </a>
                    ) : (
                      <span className="text-ivory/85">{item.value}</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={settings.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="tap-44 inline-flex items-center rounded-full bg-gold px-6 text-[11px] font-bold uppercase tracking-[0.2em] text-chocolate transition-colors hover:bg-gold-bright"
              >
                WhatsApp us →
              </a>
              <a
                href={settings.instagram}
                target="_blank"
                rel="noreferrer"
                className="tap-44 inline-flex items-center rounded-full border border-ivory/30 px-6 text-[11px] font-bold uppercase tracking-[0.2em] transition-colors hover:border-gold hover:text-gold"
              >
                Instagram
              </a>
            </div>

            <div className="mt-10 overflow-hidden rounded-[3px] border border-gold/30">
              <iframe
                title={`${settings.brandName} studio location`}
                src={settings.mapEmbed}
                className="h-64 w-full grayscale sepia-[0.35] contrast-[0.95]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </aside>

        {/* the brief */}
        <div data-nav-theme="light" className="bg-ivory px-5 py-16 text-chocolate md:px-10 md:py-20 lg:col-span-7 lg:px-[max(3rem,6vw)] lg:py-24">
          <p className="spec-label text-olive">{page.formEyebrow}</p>
          <h2 className="text-display-md mt-5 max-w-xl font-display font-light">{page.formHeading}</h2>
          <div className="mt-12 max-w-2xl">
            <ContactForm copy={page} />
          </div>
        </div>
      </section>
    </>
  );
}
