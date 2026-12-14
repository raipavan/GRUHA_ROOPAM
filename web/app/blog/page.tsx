import type { Metadata } from "next";
import { JsonLd } from "@/components/ConnectedSeoHead";
import PageHeader from "@/components/PageHeader";
import BlogGrid from "@/components/blog/BlogGrid";
import CTASection from "@/components/sections/CTASection";
import { buildPageJsonLd, buildPageMetadata } from "@/lib/seo";
import { getBlogPage, getBlogPosts, getHomepage, getPageHero, getSiteSettings } from "@/lib/strapi";

export const revalidate = 15;

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([getBlogPage(), getSiteSettings()]);
  return buildPageMetadata({
    seo: page.seo,
    settings,
    path: "/blog",
    fallbackTitle: "Blog",
    fallbackDescription:
      "Essays, technical guides and field notes from Griha Roopam on construction, interiors and architecture.",
  });
}

export default async function BlogPage() {
  const [page, posts, settings, home, hero] = await Promise.all([
    getBlogPage(),
    getBlogPosts(),
    getSiteSettings(),
    getHomepage(),
    getPageHero("blog-page"),
  ]);

  const categoriesCount = new Set(posts.map((p) => p.category)).size;
  const jsonLd = buildPageJsonLd({
    seo: page.seo,
    settings,
    path: "/blog",
    title: page.seo?.seoTitle || page.seo?.metaTitle || "Blog",
    description: page.seo?.seoDescription || page.seo?.metaDescription || page.intro,
    image: hero.src,
    defaultSchemaType: "WebPage",
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHeader
        eyebrow={page.eyebrow}
        title={page.seo?.h1Heading || page.title}
        intro={page.intro}
        picture={hero}
        meta={[
          { label: "Articles", value: String(posts.length).padStart(2, "0") },
          { label: "Topics", value: String(categoriesCount).padStart(2, "0") },
        ]}
      />
      <BlogGrid posts={posts} filterAllLabel={page.filterAllLabel} emptyMessage={page.emptyMessage} />
      <CTASection settings={settings} heading={home.ctaHeading} image={home.ctaImage} />
    </>
  );
}
