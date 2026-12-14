import type { MetadataRoute } from "next";
import { resolveAbsoluteUrl, SITE_URL } from "@/lib/seo";
import {
  getAbout,
  getBlogPage,
  getBlogPosts,
  getContactPage,
  getHomepage,
  getProjects,
  getProjectsPage,
  getServices,
  getServicesPage,
} from "@/lib/strapi";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [home, about, projectsPage, servicesPage, blogPage, contactPage, projects, posts, services] =
    await Promise.all([
      getHomepage(),
      getAbout(),
      getProjectsPage(),
      getServicesPage(),
      getBlogPage(),
      getContactPage(),
      getProjects(),
      getBlogPosts(),
      getServices(),
    ]);

  const staticCandidates: {
    url: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
    noIndex?: boolean;
  }[] = [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1, noIndex: home.seo?.noIndex },
    { url: resolveAbsoluteUrl("/projects"), changeFrequency: "monthly", priority: 0.9, noIndex: projectsPage.seo?.noIndex },
    { url: resolveAbsoluteUrl("/services"), changeFrequency: "monthly", priority: 0.8, noIndex: servicesPage.seo?.noIndex },
    { url: resolveAbsoluteUrl("/about"), changeFrequency: "yearly", priority: 0.6, noIndex: about.seo?.noIndex },
    { url: resolveAbsoluteUrl("/blog"), changeFrequency: "weekly", priority: 0.8, noIndex: blogPage.seo?.noIndex },
    { url: resolveAbsoluteUrl("/contact"), changeFrequency: "yearly", priority: 0.7, noIndex: contactPage.seo?.noIndex },
  ];

  const staticRoutes: MetadataRoute.Sitemap = staticCandidates
    .filter((item) => !item.noIndex)
    .map(({ url, changeFrequency, priority }) => ({ url, changeFrequency, priority }));

  const serviceRoutes: MetadataRoute.Sitemap = services
    .filter((service) => !service.seo?.noIndex)
    .map((service) => ({
      url: resolveAbsoluteUrl(`/services/${service.slug}`),
      changeFrequency: "monthly",
      priority: 0.8,
    }));

  const projectRoutes: MetadataRoute.Sitemap = projects
    .filter((project) => !project.seo?.noIndex)
    .map((project) => ({
      url: resolveAbsoluteUrl(`/projects/${project.slug}`),
      changeFrequency: "yearly",
      priority: 0.7,
    }));

  const blogRoutes: MetadataRoute.Sitemap = posts
    .filter((post) => !post.seo?.noIndex)
    .map((post) => {
      const parsed = post.publishedDate ? new Date(post.publishedDate) : null;
      const lastModified = parsed && !Number.isNaN(parsed.getTime()) ? parsed : undefined;
      return {
        url: resolveAbsoluteUrl(`/blog/${post.slug}`),
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: "monthly",
        priority: 0.7,
      };
    });

  return [...staticRoutes, ...serviceRoutes, ...projectRoutes, ...blogRoutes];
}
