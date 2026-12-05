import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Fraunces, Manrope } from "next/font/google";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ScrollProgress from "@/components/ScrollProgress";
import CustomCursor from "@/components/CustomCursor";
import Preloader, { preloaderBootScript } from "@/components/Preloader";
import SmoothScroll from "@/components/SmoothScroll";
import { getSiteSettings } from "@/lib/strapi";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-fraunces",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = settings.seo?.metaTitle || `${settings.brandName} — ${settings.tagline}`;
  const description = settings.seo?.metaDescription || settings.footerNote;
  const ogImage = settings.seo?.ogImage || "/images/villa-dusk.jpg";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s — ${settings.brandName}`,
    },
    description,
    keywords: [
      "construction company Bangalore",
      "interior design Bangalore",
      "design and build",
      "turnkey interiors Bengaluru",
      "architects Bangalore",
    ],
    openGraph: {
      title,
      description,
      url: siteUrl,
      siteName: settings.brandName,
      type: "website",
      images: [{ url: ogImage, width: 1800, height: 1200, alt: settings.brandName }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#402220",
  colorScheme: "light",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable}`} suppressHydrationWarning>
      <body className="grain bg-ivory text-chocolate">
        <Script id="gr-preloader-boot" strategy="beforeInteractive">
          {preloaderBootScript}
        </Script>
        <Preloader />
        <CustomCursor />
        <SmoothScroll />
        <ScrollProgress />
        <Nav
          brandName={settings.brandName}
          logoUrl={settings.logo}
          phone={settings.phone}
          email={settings.email}
          links={settings.navLinks}
          serviceLinks={settings.serviceDropdownLinks}
          ctaLabel={settings.navCtaLabel || "Book Private Viewing"}
          ctaHref={settings.navCtaHref}
          city={settings.city}
        />
        <main>{children}</main>
        <Footer settings={settings} />
      </body>
    </html>
  );
}
