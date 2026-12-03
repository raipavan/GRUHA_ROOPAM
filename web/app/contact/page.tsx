import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ContactForm from "@/components/contact/ContactForm";
import { getSiteSettings } from "@/lib/strapi";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Start a project with Griha Roopam. Tell us about your site, budget and how you want to live.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  const details = [
    { label: "Call", value: settings.phone, href: `tel:${settings.phone.replace(/\s+/g, "")}` },
    { label: "Email", value: settings.email, href: `mailto:${settings.email}` },
    { label: "Studio", value: `${settings.address}, ${settings.city}` },
    { label: "Hours", value: "Monday – Saturday, 9:30 – 18:30" },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Tell us what you're imagining."
        intro="A site visit is free and there is no obligation. Bring your drawings, your questions, or just a rough idea — we will tell you honestly what is possible."
      />

      <section className="bg-ivory py-16 md:py-24">
        <div className="container-x grid gap-14 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="eyebrow">Project enquiry</p>
            <h2 className="mt-4 font-display text-3xl text-chocolate md:text-4xl">
              Start with a conversation.
            </h2>
            <div className="mt-10">
              <ContactForm />
            </div>
          </div>

          <aside className="md:col-span-4 md:col-start-9">
            <div className="divide-y divide-line border-y border-line">
              {details.map((item) => (
                <div key={item.label} className="py-5">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-gold-deep">{item.label}</p>
                  {item.href ? (
                    <a href={item.href} className="mt-2 block text-sm text-chocolate hover:text-gold-deep">
                      {item.value}
                    </a>
                  ) : (
                    <p className="mt-2 text-sm leading-relaxed text-chocolate">{item.value}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center gap-5 text-[10px] uppercase tracking-[0.18em] text-taupe">
              <a href={settings.instagram} target="_blank" rel="noreferrer" className="hover:text-gold-deep">
                Instagram
              </a>
              <a href={settings.whatsapp} target="_blank" rel="noreferrer" className="hover:text-gold-deep">
                WhatsApp
              </a>
            </div>

            <div className="mt-8 overflow-hidden border border-line">
              <iframe
                title="Griha Roopam studio location"
                src={settings.mapEmbed}
                className="h-64 w-full grayscale"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
