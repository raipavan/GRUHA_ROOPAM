import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/ConnectedSeoHead";
import BlogContent from "@/components/blog/BlogContent";
import CTASection from "@/components/sections/CTASection";
import { luxSrcSetFromUrl } from "@/lib/luxImages";
import { buildPageJsonLd, buildPageMetadata } from "@/lib/seo";
import { getBlogPage, getBlogPost, getBlogPosts, getHomepage, getSiteSettings } from "@/lib/strapi";

export const revalidate = 15;

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([getBlogPost(slug), getSiteSettings()]);
  if (!post) return { title: "Article not found" };
  return buildPageMetadata({
    seo: post.seo,
    settings,
    path: `/blog/${post.slug}`,
    fallbackTitle: post.title,
    fallbackDescription: post.excerpt,
    fallbackImage: post.coverImage,
    fallbackOgType: "article",
  });
}

function formatDate(raw: string): string {
  if (!raw) return "";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, posts, page, settings, home] = await Promise.all([
    getBlogPost(slug),
    getBlogPosts(),
    getBlogPage(),
    getSiteSettings(),
    getHomepage(),
  ]);
  if (!post) notFound();

  const related = posts.filter((item) => item.slug !== post.slug).slice(0, 2);
  const jsonLd = buildPageJsonLd({
    seo: post.seo,
    settings,
    path: `/blog/${post.slug}`,
    title: post.seo?.seoTitle || post.seo?.metaTitle || post.title,
    description: post.seo?.seoDescription || post.seo?.metaDescription || post.excerpt,
    image: post.coverImage,
    defaultSchemaType: "BlogPosting",
    article: {
      author: post.author,
      publishedDate: post.publishedDate,
      category: post.category,
    },
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <section data-nav-theme="dark" className="relative min-h-[82svh] w-full overflow-hidden bg-chocolate-deep text-ivory">
        <img
          src={post.coverImage}
          srcSet={luxSrcSetFromUrl(post.coverImage)}
          sizes="100vw"
          alt={post.coverAlt || post.title}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1B0D0C] via-[#1B0D0C]/45 to-[#1B0D0C]/65" />
        <div className="container-x relative flex min-h-[82svh] flex-col justify-end pb-12 pt-36 md:pb-16">
          <Link href="/blog" className="spec-label inline-flex w-fit items-center gap-2 text-ivory/75 transition-colors hover:text-gold">
            ← {page.detailBackLabel}
          </Link>
          <p className="spec-label mt-8 text-gold">{post.category}</p>
          <h1 className="mt-4 max-w-[20ch] font-display text-[clamp(2.3rem,1.2rem+4vw,5.5rem)] font-light leading-[0.98] tracking-[-0.03em]">
            {post.seo?.h1Heading || post.title}
          </h1>
          <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-ivory/20 pt-7 sm:grid-cols-3 md:max-w-2xl">
            <div>
              <dt className="spec-label text-ivory/50">Written by</dt>
              <dd className="mt-1.5 text-sm text-ivory">
                {post.author}
                {post.authorRole ? <span className="block text-xs text-ivory/55">{post.authorRole}</span> : null}
              </dd>
            </div>
            <div>
              <dt className="spec-label text-ivory/50">Published</dt>
              <dd className="mt-1.5 text-sm text-ivory">{formatDate(post.publishedDate)}</dd>
            </div>
            <div>
              <dt className="spec-label text-ivory/50">Reading time</dt>
              <dd className="mt-1.5 text-sm text-ivory">{post.readTime}</dd>
            </div>
          </dl>
        </div>
      </section>

      <article data-nav-theme="light" className="bg-ivory py-[clamp(4.5rem,9vw,8rem)] text-chocolate">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="spec-label text-olive">Summary</p>
            <p className="mt-4 font-display text-xl font-light leading-[1.45] text-chocolate/90">{post.excerpt}</p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <BlogContent content={post.content} />
          </div>
        </div>
      </article>

      {related.length > 0 ? (
        <section data-nav-theme="light" className="border-t border-chocolate/15 bg-sand py-[clamp(4rem,8vw,7rem)] text-chocolate">
          <div className="container-x">
            <p className="spec-label text-olive">{page.relatedHeading}</p>
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {related.map((item) => (
                <Link key={item.slug} href={`/blog/${item.slug}`} data-cursor="Read" className="group block">
                  <div className="relative overflow-hidden rounded-[2px] bg-chocolate">
                    <img
                      src={item.coverImage}
                      srcSet={luxSrcSetFromUrl(item.coverImage)}
                      sizes="(min-width: 768px) 44vw, 92vw"
                      alt={item.coverAlt || item.title}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-[1.8s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]"
                    />
                  </div>
                  <p className="spec-label mt-5 text-olive">
                    {item.category} · {item.readTime}
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-light leading-snug transition-colors group-hover:text-gold-deep">
                    {item.title}
                  </h2>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CTASection settings={settings} heading={home.ctaHeading} image={home.ctaImage} />
    </>
  );
}
