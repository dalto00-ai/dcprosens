"use client";

import { useEffect } from "react";
import { captureAttribution, trackEvent } from "@/lib/analytics";

const GA_MEASUREMENT_ID = "G-Y4EJZ062FD";
const GTM_CONTAINER_ID = "GTM-PLJ3LS29";

// EEA + UK + Switzerland ISO codes where Consent Mode v2 requires opt-in default=denied.
// Outside these regions (e.g., Brazil, US, LATAM, Asia), analytics_storage defaults to granted
// unless the visitor explicitly chooses "Essential Only" in CookieConsentBanner.
const EEA_UK_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IS", "IE", "IT", "LV", "LI", "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO",
  "SK", "SI", "ES", "SE", "GB", "CH",
];

export default function AnalyticsLoader() {
  useEffect(() => {
    // Always capture first-touch / session UTMs & referrer on landing before any navigation
    captureAttribution();

    let analyticsLoaded = false;
    let adsenseLoaded = false;

    const loadAdSense = () => {
      if (adsenseLoaded) return;
      adsenseLoaded = true;
      if (!document.querySelector('script[data-adsense-loaded="1"]')) {
        const adsScript = document.createElement("script");
        adsScript.async = true;
        adsScript.crossOrigin = "anonymous";
        adsScript.dataset.adsenseLoaded = "1";
        adsScript.src =
          "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1743865545749571";
        document.head.appendChild(adsScript);
      }
    };

    const loadAnalytics = (triggeredByUser = false) => {
      if (triggeredByUser) {
        loadAdSense();
      }
      if (analyticsLoaded) return;
      analyticsLoaded = true;

      window.removeEventListener("scroll", onUserInteract);
      window.removeEventListener("pointerdown", onUserInteract);
      window.removeEventListener("mousemove", onUserInteract);
      window.removeEventListener("keydown", onUserInteract);
      window.removeEventListener("touchstart", onUserInteract);

      // 1. Initialize dataLayer, gtag(), and regional Consent Mode v2 defaults
      const gtmInline = document.createElement("script");
      gtmInline.innerHTML = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        window.gtag = gtag;
        var savedConsent = null;
        try { savedConsent = localStorage.getItem('dc_cookie_consent'); } catch(e) {}
        if (savedConsent === 'accepted') {
          gtag('consent', 'default', {
            'analytics_storage': 'granted',
            'ad_storage': 'granted',
            'ad_user_data': 'granted',
            'ad_personalization': 'granted'
          });
        } else if (savedConsent === 'essential') {
          gtag('consent', 'default', {
            'analytics_storage': 'denied',
            'ad_storage': 'denied',
            'ad_user_data': 'denied',
            'ad_personalization': 'denied'
          });
        } else {
          gtag('consent', 'default', {
            'analytics_storage': 'denied',
            'ad_storage': 'denied',
            'ad_user_data': 'denied',
            'ad_personalization': 'denied',
            'region': ${JSON.stringify(EEA_UK_REGIONS)},
            'wait_for_update': 500
          });
          gtag('consent', 'default', {
            'analytics_storage': 'granted',
            'ad_storage': 'granted',
            'ad_user_data': 'granted',
            'ad_personalization': 'granted'
          });
        }
        gtag('js', new Date());
        gtag('config', '${GA_MEASUREMENT_ID}', {
          'send_page_view': true
        });
      `;
      document.head.appendChild(gtmInline);

      // 2. Load Google Analytics 4 gtag.js directly so GA4 + custom events always fire
      const gaScript = document.createElement("script");
      gaScript.async = true;
      gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
      document.head.appendChild(gaScript);

      // 3. Load Google Tag Manager container
      const gtmScript = document.createElement("script");
      gtmScript.async = true;
      gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`;
      document.head.appendChild(gtmScript);
    };

    const onUserInteract = () => loadAnalytics(true);

    window.addEventListener("scroll", onUserInteract, { passive: true });
    window.addEventListener("pointerdown", onUserInteract, { passive: true });
    window.addEventListener("mousemove", onUserInteract, { passive: true });
    window.addEventListener("keydown", onUserInteract, { passive: true });
    window.addEventListener("touchstart", onUserInteract, { passive: true });

    // Load GA4+GTM after first paint settles (3.8s) and AdSense after TTI (6.5s)
    // unless a real visitor interacts first (in which case both load immediately).
    const analyticsTimeoutId = setTimeout(() => loadAnalytics(false), 3800);
    const adsenseTimeoutId = setTimeout(loadAdSense, 6500);

    // Site-wide delegated click tracking for Amazon affiliate links (dcprosens-20)
    // and internal monetization CTAs (/ebooks/, /pricing/) so GA4 always shows
    // which exact page and traffic source (Bing, Google, AI, etc.) drove each revenue click.
    const handleRevenueClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href") || "";
      if (!href) return;

      if (/amazon\.|amzn\.to/i.test(href)) {
        let affiliateTag = "dcprosens-20";
        try {
          const parsed = new URL(href, window.location.origin);
          affiliateTag = parsed.searchParams.get("tag") || affiliateTag;
        } catch {
          // ignore malformed href
        }
        const productId = anchor.dataset.affiliateId || "";
        const productName =
          anchor.dataset.affiliateName ||
          (anchor.textContent || "").trim().slice(0, 80) ||
          "Amazon Product";
        const productCategory = anchor.dataset.affiliateCategory || "gear";
        trackEvent("affiliate_click", {
          affiliate_network: "amazon",
          affiliate_tag: affiliateTag,
          product_id: productId,
          product_name: productName,
          product_category: productCategory,
          destination_url: href.slice(0, 200),
        });
      } else if (/^\/(ebooks|pricing|vip-overhaul)(\/|$)/i.test(href)) {
        const promoId = anchor.dataset.promoId || href.replace(/^\/|\/$/g, "").replace(/\//g, "_");
        const promoName =
          anchor.dataset.promoName ||
          (anchor.textContent || "").trim().slice(0, 80) ||
          href;
        trackEvent("select_promotion", {
          promotion_id: promoId,
          promotion_name: promoName,
          destination_path: href,
        });
      }
    };

    document.addEventListener("click", handleRevenueClick, { capture: true });

    return () => {
      clearTimeout(analyticsTimeoutId);
      clearTimeout(adsenseTimeoutId);
      document.removeEventListener("click", handleRevenueClick, { capture: true });
      window.removeEventListener("scroll", onUserInteract);
      window.removeEventListener("pointerdown", onUserInteract);
      window.removeEventListener("mousemove", onUserInteract);
      window.removeEventListener("keydown", onUserInteract);
      window.removeEventListener("touchstart", onUserInteract);
    };
  }, []);

  return null;
}
