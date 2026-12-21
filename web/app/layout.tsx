import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Fraunces, Manrope } from "next/font/google";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ScrollProgress from "@/components/ScrollProgress";
import CustomCursor from "@/components/CustomCursor";
import ConnectedSeoHead, { SeoHeadScripts } from "@/components/ConnectedSeoHead";
import Preloader, { preloaderBootScript } from "@/components/Preloader";
import SmoothScroll from "@/components/SmoothScroll";
import { combineKeywords, DEFAULT_OG_IMAGE, resolveAbsoluteUrl, SITE_URL } from "@/lib/seo";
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

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = settings.seo?.seoTitle || settings.seo?.metaTitle || `${settings.brandName} — ${settings.tagline}`;
  const description = settings.seo?.seoDescription || settings.seo?.metaDescription || settings.footerNote;
  const ogTitle = settings.seo?.ogTitle || title;
  const ogDescription = settings.seo?.ogDescription || description;
  const ogImage = resolveAbsoluteUrl(settings.seo?.ogImage || DEFAULT_OG_IMAGE);
  const keywords = combineKeywords(settings.seo, [
    "construction company Bangalore",
    "interior design Bangalore",
    "design and build",
    "turnkey interiors Bengaluru",
    "architects Bangalore",
  ]);

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: settings.titleTemplate || "%s | Griha Roopam",
    },
    description,
    keywords,
    robots: {
      index: !settings.seo?.noIndex,
      follow: !settings.seo?.noFollow,
    },
    ...(settings.googleSiteVerification
      ? { verification: { google: settings.googleSiteVerification } }
      : {}),
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: SITE_URL,
      siteName: settings.brandName,
      type: settings.seo?.ogType || "website",
      images: [{ url: ogImage, width: 1800, height: 1200, alt: settings.brandName }],
    },
    twitter: {
      card: settings.seo?.twitterCard || "summary_large_image",
      title: ogTitle,
      description: ogDescription,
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
      <head>
        <SeoHeadScripts settings={settings} />
      </head>
      <body className="grain bg-ivory text-chocolate">
        <Script id="gr-preloader-boot" strategy="beforeInteractive">
          {preloaderBootScript}
        </Script>
        <ConnectedSeoHead settings={settings} />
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
