"use client";

import { useEffect } from "react";
import { captureAttribution } from "@/lib/analytics";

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

    let loaded = false;

    const loadAnalytics = () => {
      if (loaded) return;
      loaded = true;

      window.removeEventListener("scroll", loadAnalytics);
      window.removeEventListener("click", loadAnalytics);
      window.removeEventListener("mousemove", loadAnalytics);
      window.removeEventListener("keydown", loadAnalytics);
      window.removeEventListener("touchstart", loadAnalytics);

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

    window.addEventListener("scroll", loadAnalytics, { passive: true });
    window.addEventListener("click", loadAnalytics, { passive: true });
    window.addEventListener("mousemove", loadAnalytics, { passive: true });
    window.addEventListener("keydown", loadAnalytics, { passive: true });
    window.addEventListener("touchstart", loadAnalytics, { passive: true });

    // Load quickly (1.2s fallback) so short visits and direct landing sessions are recorded
    const timeoutId = setTimeout(loadAnalytics, 1200);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener("scroll", loadAnalytics);
      window.removeEventListener("click", loadAnalytics);
      window.removeEventListener("mousemove", loadAnalytics);
      window.removeEventListener("keydown", loadAnalytics);
      window.removeEventListener("touchstart", loadAnalytics);
    };
  }, []);

  return null;
}
