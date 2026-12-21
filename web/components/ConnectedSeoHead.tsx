import AnalyticsTracker from "@/components/AnalyticsTracker";
import { buildOrganizationJsonLd } from "@/lib/seo";
import type { SiteSettings } from "@/lib/types";

const GA4_ID_RE = /^(G|AW|GT)-[A-Za-z0-9-]+$/;
const GTM_ID_RE = /^GTM-[A-Za-z0-9-]+$/;
const DEFAULT_GTM_ID = "GTM-58C5JWQD";

function resolveAnalyticsIds(settings: SiteSettings) {
  const gtmId = (settings.gtmContainerId || process.env.NEXT_PUBLIC_GTM_ID || DEFAULT_GTM_ID).trim();
  const ga4Id = (settings.ga4MeasurementId || process.env.NEXT_PUBLIC_GA4_ID || "").trim();
  const validGtm = GTM_ID_RE.test(gtmId);
  // Guarantee at most one Google tag per page: when GTM is active, GA4 is managed inside GTM.
  const validGa4 = !validGtm && GA4_ID_RE.test(ga4Id);
  return { gtmId, ga4Id, validGtm, validGa4 };
}

/** Renders a `<script type="application/ld+json">` block with `<` escaped safely. */
export function JsonLd({
  data,
}: {
  data: Record<string, unknown> | Record<string, unknown>[] | null | undefined;
}) {
  if (!data) return null;
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

/**
 * Renders the single Google tag (GTM or direct GA4 fallback) directly inside `<head>`
 * so it appears immediately in SSR HTML on every page without duplicate Google tags.
 */
export function SeoHeadScripts({ settings }: { settings: SiteSettings }) {
  const { gtmId, ga4Id, validGtm, validGa4 } = resolveAnalyticsIds(settings);

  if (validGtm) {
    return (
      <>
        <script
          async
          src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];\nfunction gtag(){dataLayer.push(arguments);}\ngtag('js', new Date());`,
          }}
        />
      </>
    );
  }

  if (validGa4) {
    return (
      <>
        <script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];\nfunction gtag(){dataLayer.push(arguments);}\ngtag('js', new Date());\ngtag('config', ${JSON.stringify(ga4Id)}, { send_page_view: false });`,
          }}
        />
      </>
    );
  }

  return null;
}

/**
 * Injects the GTM `<noscript>` fallback, site-wide Organization/ProfessionalService
 * JSON-LD schema, and the client-side AnalyticsTracker inside `<body>`.
 */
export default function ConnectedSeoHead({ settings }: { settings: SiteSettings }) {
  const { gtmId, validGtm, validGa4 } = resolveAnalyticsIds(settings);

  return (
    <>
      {validGtm ? (
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
      ) : null}
      <JsonLd data={buildOrganizationJsonLd(settings)} />
      {validGtm || validGa4 ? <AnalyticsTracker hasGtm={validGtm} hasGa4={validGa4} /> : null}
    </>
  );
}
