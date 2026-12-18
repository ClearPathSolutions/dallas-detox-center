import Script from "next/script";
import { site } from "@/lib/site";

/**
 * Measurement tags, rendered from the root layout so they are on every page.
 *
 *   1. GA4 via gtag.js     — only when NEXT_PUBLIC_GA_ID is set.
 *   2. CallTrackingMetrics — attributes phone calls to their traffic source.
 *
 * Google Tag Manager was removed on 2026-12-18, along with everything it
 * deployed (GA4 G-RJHLJX3NKL, Google Ads AW-11089666205, Microsoft Clarity)
 * and the dataLayer click/submit events that only it consumed.
 *
 * This site sends a strict CSP: a new vendor's host must be allowed in
 * ANALYTICS_HOSTS in next.config.ts or the browser blocks it.
 */
export function Analytics() {
  const ga = process.env.NEXT_PUBLIC_GA_ID;
  const ctm = site.analytics.callTrackingAccount;

  return (
    <>
      {ga && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${ga}', { anonymize_ip: true });`}
          </Script>
        </>
      )}

      {/*
        CallTrackingMetrics. A plain async tag — NOT next/script, and NOT
        synchronous. Do not "fix" this back to an eager or blocking tag; both
        break the number swap silently, which is why it looks harmless.

        A synchronous tag executes while the parser is still in <head>, before
        <body> exists. CTM's number scan defaults its root to document.body and
        no-ops when that is null, so it can miss every phone number on the page:
        no swap, one hardcoded number for all traffic, and CTM left guessing
        which web session an inbound call belongs to.

        `beforeInteractive` is the same trap wearing a Next.js hat — it injects
        into <head> during bootstrap. It has a second failure here too: it
        rewrites the numbers before hydration, and React then reverts the swap
        and replaces the server HTML wholesale.

        Absolute https://, never the protocol-relative //264810.tctm.co/... form
        CTM hands out. Rendered from the root layout so it is on every page,
        campaign landing pages included.

        Verifying an install: count with
          document.querySelectorAll('script[src*="tctm.co/t.js"]').length  // 1
        NOT script[src*="tctm.co"], which returns 2 on a healthy install
        because t.js injects its own p.js. Removing that "duplicate" breaks CTM.
      */}
      {ctm && <script async src={`https://${ctm}.tctm.co/t.js`} />}
    </>
  );
}
