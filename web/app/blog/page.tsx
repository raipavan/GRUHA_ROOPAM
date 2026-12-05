import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import BlogGrid from "@/components/blog/BlogGrid";
import CTASection from "@/components/sections/CTASection";
import { getBlogPage, getBlogPosts, getHomepage, getPageHero, getSiteSettings } from "@/lib/strapi";

export const revalidate = 15;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getBlogPage();
  const title = page.seo?.metaTitle || "Blog";
  const description =
    page.seo?.metaDescription ||
    "Essays, technical guides and field notes from Griha Roopam on construction, interiors and architecture.";
  const ogImage = page.seo?.ogImage;
  return {
    title,
    description,
    ...(ogImage ? { openGraph: { title, description, images: [{ url: ogImage }] } } : {}),
  };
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

  return (
    <>
      <PageHeader
        eyebrow={page.eyebrow}
        title={page.title}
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
