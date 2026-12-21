import Script from "next/script";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import { buildOrganizationJsonLd } from "@/lib/seo";
import type { SiteSettings } from "@/lib/types";

const GA4_ID_RE = /^(G|AW|GT)-[A-Za-z0-9-]+$/;
const GTM_ID_RE = /^GTM-[A-Za-z0-9-]+$/;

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
 * Injects site-wide Organization/ProfessionalService JSON-LD schema and
 * Strapi-configured analytics (GA4 `gtag.js` and Google Tag Manager).
 */
export default function ConnectedSeoHead({ settings }: { settings: SiteSettings }) {
  const ga4Id = (settings.ga4MeasurementId || process.env.NEXT_PUBLIC_GA4_ID || "").trim();
  const gtmId = (settings.gtmContainerId || process.env.NEXT_PUBLIC_GTM_ID || "").trim();
  const validGa4 = GA4_ID_RE.test(ga4Id);
  const validGtm = GTM_ID_RE.test(gtmId);

  return (
    <>
      <JsonLd data={buildOrganizationJsonLd(settings)} />
      {validGa4 ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`}
            strategy="afterInteractive"
          />
          <Script id="gr-ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', ${JSON.stringify(ga4Id)}, { send_page_view: false });`}
          </Script>
        </>
      ) : null}
      {validGtm ? (
        <>
          <Script id="gr-gtm-init" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(gtmId)});`}
          </Script>
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="Google Tag Manager"
            />
          </noscript>
        </>
      ) : null}
      {validGtm || validGa4 ? <AnalyticsTracker hasGtm={validGtm} hasGa4={validGa4} /> : null}
    </>
  );
}
