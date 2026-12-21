export type AnalyticsParamValue = string | number | boolean | undefined;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

let config = {
  hasGtm: false,
  hasGa4: false,
};

/** Configures active analytics transports (called by AnalyticsTracker). */
export function configureAnalytics(next: { hasGtm: boolean; hasGa4: boolean }) {
  config = { hasGtm: next.hasGtm, hasGa4: next.hasGa4 };
}

/**
 * Emits a PII-free analytics event to GTM `dataLayer` and/or direct GA4 `gtag`.
 * Empty and undefined parameters are stripped before sending.
 */
export function trackEvent(
  event: string,
  params: Record<string, AnalyticsParamValue> = {},
) {
  if (typeof window === "undefined") return;

  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    clean[key] = value;
  }

  if (config.hasGtm) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...clean });
  }

  if (config.hasGa4 && typeof window.gtag === "function") {
    window.gtag("event", event, clean);
  }
}

/** Sends a structured SPA `page_view` event for the current route. */
export function trackPageView(pagePath: string) {
  if (typeof window === "undefined") return;
  trackEvent("page_view", {
    page_path: pagePath,
    page_location: window.location.href,
    page_title: document.title,
  });
}
