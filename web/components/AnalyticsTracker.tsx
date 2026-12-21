"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { configureAnalytics, trackEvent, trackPageView } from "@/lib/analytics";

const SCROLL_MILESTONES = [25, 50, 75, 90] as const;

const SOCIAL_HOSTS: Record<string, string> = {
  "instagram.com": "instagram",
  "facebook.com": "facebook",
  "fb.com": "facebook",
  "linkedin.com": "linkedin",
  "youtube.com": "youtube",
  "youtu.be": "youtube",
  "x.com": "x",
  "twitter.com": "x",
};

function getLabel(el: Element): string {
  const raw =
    el.getAttribute("data-track-label") ||
    el.getAttribute("aria-label") ||
    el.textContent ||
    "";
  return raw.replace(/\s+/g, " ").trim().slice(0, 80);
}

function getSectionLabel(el: Element): string {
  const container = el.closest("[data-track-section], header, nav, footer, section, aside, main");
  if (!container) return "page";

  const explicit = container.getAttribute("data-track-section");
  if (explicit) return explicit.slice(0, 60);

  const tag = container.tagName.toLowerCase();
  if (tag === "header" || tag === "footer" || tag === "nav") return tag;

  const aria = container.getAttribute("aria-label");
  if (aria) return aria.trim().slice(0, 60);

  const id = container.getAttribute("id");
  if (id) return id.slice(0, 60);

  const heading = container.querySelector("h1, h2")?.textContent?.replace(/\s+/g, " ").trim();
  if (heading) return heading.slice(0, 60);

  return tag;
}

function matchSocialPlatform(hostname: string): string | null {
  const clean = hostname.toLowerCase().replace(/^www\./, "");
  for (const [domain, platform] of Object.entries(SOCIAL_HOSTS)) {
    if (clean === domain || clean.endsWith(`.${domain}`)) {
      return platform;
    }
  }
  return null;
}

function AnalyticsTrackerInner({
  hasGtm,
  hasGa4,
}: {
  hasGtm: boolean;
  hasGa4: boolean;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedPathRef = useRef<string | null>(null);
  const firedScrollRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    configureAnalytics({ hasGtm, hasGa4 });
  }, [hasGtm, hasGa4]);

  // Track initial and SPA route page views (deduplicated for React strict mode).
  useEffect(() => {
    const query = searchParams?.toString() || "";
    const fullPath = query ? `${pathname}?${query}` : pathname;
    if (!fullPath || lastTrackedPathRef.current === fullPath) return;
    lastTrackedPathRef.current = fullPath;
    firedScrollRef.current = new Set();

    const frame = window.requestAnimationFrame(() => {
      trackPageView(fullPath);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, searchParams]);

  // Global delegated click tracking for links and interactive buttons.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const el = target?.closest("a, button");
      if (!el || el.closest("[data-track-skip='true']")) return;

      const label = getLabel(el);
      const locationSection = getSectionLabel(el);

      if (el instanceof HTMLAnchorElement) {
        const href = (el.getAttribute("href") || "").trim();
        if (!href) return;

        const lower = href.toLowerCase();

        if (lower.startsWith("tel:")) {
          trackEvent("phone_click", {
            phone_number: href.slice(4).trim(),
            link_text: label,
            location_section: locationSection,
          });
          return;
        }

        if (lower.startsWith("mailto:")) {
          trackEvent("email_click", {
            email_address: href.slice(7).split("?")[0].trim(),
            link_text: label,
            location_section: locationSection,
          });
          return;
        }

        let parsed: URL | null = null;
        try {
          parsed = new URL(href, window.location.origin);
        } catch {
          parsed = null;
        }

        const host = parsed?.hostname.toLowerCase() || "";
        if (host.includes("wa.me") || host.includes("whatsapp.com")) {
          trackEvent("whatsapp_click", {
            link_url: href,
            link_text: label,
            location_section: locationSection,
          });
          return;
        }

        const social = host ? matchSocialPlatform(host) : null;
        if (social) {
          trackEvent("social_click", {
            platform: social,
            link_url: href,
            link_text: label,
            location_section: locationSection,
          });
          return;
        }

        const routePath = parsed && parsed.origin === window.location.origin ? parsed.pathname : "";
        const normalizedPath = routePath.replace(/\/+$/, "") || "/";

        if (el.hasAttribute("data-track-cta") || normalizedPath === "/contact") {
          trackEvent("cta_click", {
            cta_label: label,
            cta_href: href,
            location_section: locationSection,
          });
          return;
        }

        const projectMatch = normalizedPath.match(/^\/projects\/([^/]+)$/);
        if (projectMatch) {
          trackEvent("project_click", {
            project_slug: projectMatch[1],
            link_text: label,
            location_section: locationSection,
          });
          return;
        }

        const serviceMatch = normalizedPath.match(/^\/services\/([^/]+)$/);
        if (serviceMatch) {
          trackEvent("service_click", {
            service_slug: serviceMatch[1],
            link_text: label,
            location_section: locationSection,
          });
          return;
        }

        const blogMatch = normalizedPath.match(/^\/blog\/([^/]+)$/);
        if (blogMatch) {
          trackEvent("blog_click", {
            article_slug: blogMatch[1],
            link_text: label,
            location_section: locationSection,
          });
          return;
        }

        const navContainer = el.closest("header, nav, footer");
        if (navContainer) {
          trackEvent("nav_click", {
            link_text: label,
            link_url: href,
            nav_area: navContainer.tagName.toLowerCase(),
          });
          return;
        }

        if (parsed && /^https?:$/i.test(parsed.protocol) && parsed.origin !== window.location.origin) {
          trackEvent("outbound_click", {
            link_url: href,
            link_text: label,
            location_section: locationSection,
          });
        }
        return;
      }

      if (el instanceof HTMLButtonElement) {
        trackEvent("button_click", {
          button_text: label,
          location_section: locationSection,
        });
      }
    };

    document.addEventListener("click", onClick, { capture: true, passive: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  // Scroll depth milestone tracking (25%, 50%, 75%, 90%) per route.
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (maxScroll <= 0) return;
        const pct = Math.min(100, Math.round((window.scrollY / maxScroll) * 100));
        for (const milestone of SCROLL_MILESTONES) {
          if (pct >= milestone && !firedScrollRef.current.has(milestone)) {
            firedScrollRef.current.add(milestone);
            trackEvent("scroll_depth", {
              percent_scrolled: milestone,
              page_path: pathname,
            });
          }
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  return null;
}

/**
 * Client-side analytics tracker that records SPA page views, delegated clicks,
 * and scroll depth milestones for GTM and GA4.
 */
export default function AnalyticsTracker({
  hasGtm,
  hasGa4,
}: {
  hasGtm: boolean;
  hasGa4: boolean;
}) {
  return (
    <Suspense fallback={null}>
      <AnalyticsTrackerInner hasGtm={hasGtm} hasGa4={hasGa4} />
    </Suspense>
  );
}
