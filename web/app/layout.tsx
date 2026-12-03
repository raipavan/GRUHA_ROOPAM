import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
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

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Griha Roopam — Design, Build, Belong",
    template: "%s — Griha Roopam",
  },
  description:
    "Griha Roopam is a design-and-build studio in Hyderabad crafting considered residences, workspaces and interiors — architecture, construction and interiors under one roof.",
  keywords: [
    "construction company Hyderabad",
    "interior design Hyderabad",
    "design and build",
    "turnkey interiors",
    "architects Hyderabad",
  ],
  openGraph: {
    title: "Griha Roopam — Design, Build, Belong",
    description:
      "Architecture, construction and interiors under one roof. Homes built with intent in Hyderabad.",
    url: siteUrl,
    siteName: "Griha Roopam",
    type: "website",
    images: [{ url: "/images/villa-dusk.jpg", width: 1800, height: 1200, alt: "Griha Roopam residence" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Griha Roopam — Design, Build, Belong",
    description: "Architecture, construction and interiors under one roof.",
    images: ["/images/villa-dusk.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#402220",
  colorScheme: "light",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable}`}>
      <body className="grain bg-ivory text-chocolate">
        <SmoothScroll />
        <Nav brandName={settings.brandName} phone={settings.phone} />
        <main>{children}</main>
        <Footer settings={settings} />
      </body>
    </html>
  );
}
