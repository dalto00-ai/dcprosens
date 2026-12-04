// GA4 tracking + persistent first-touch/last-touch traffic attribution.
// Captures UTMs, external referrer, landing page, and inferred channel on arrival
// so every lead, checkout, and purchase event in GA4 and every owner email alert
// clearly shows where the visitor came from.

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export interface TrafficAttribution {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_term: string;
  utm_content: string;
  gclid: string;
  fbclid: string;
  referrer: string;
  referrer_domain: string;
  landing_page: string;
  current_page: string;
  traffic_channel: string;
}

const FIRST_TOUCH_KEY = 'dc_attribution_first_v1';
const LAST_TOUCH_KEY = 'dc_attribution_last_v1';

function extractDomain(url: string): string {
  if (!url) return '';
  try {
    return new URL(url).hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return '';
  }
}

function inferChannel(utmSource: string, utmMedium: string, refDomain: string, gclid: string, fbclid: string): string {
  if (utmSource) {
    return `${utmSource} / ${utmMedium || 'referral'}`;
  }
  if (gclid) return 'google / cpc';
  if (fbclid) return 'meta / paid_social';
  if (!refDomain) return 'direct / none';
  if (/google\./i.test(refDomain)) return 'google / organic';
  if (/bing\.com|duckduckgo\.com|yahoo\.com|yandex\.|baidu\.com|ecosia\.org/i.test(refDomain)) {
    return `${refDomain} / organic`;
  }
  if (/chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com/i.test(refDomain)) {
    return `${refDomain} / ai_assistant`;
  }
  if (/instagram\.com|tiktok\.com|youtube\.com|youtu\.be|t\.co|x\.com|twitter\.com|reddit\.com|facebook\.com|discord\.com|twitch\.tv/i.test(refDomain)) {
    return `${refDomain} / social`;
  }
  return `${refDomain} / referral`;
}

export function captureAttribution(): TrafficAttribution | null {
  if (typeof window === 'undefined') return null;

  try {
    const params = new URLSearchParams(window.location.search);
    const utm_source = (params.get('utm_source') || '').trim().slice(0, 80);
    const utm_medium = (params.get('utm_medium') || '').trim().slice(0, 80);
    const utm_campaign = (params.get('utm_campaign') || '').trim().slice(0, 100);
    const utm_term = (params.get('utm_term') || '').trim().slice(0, 100);
    const utm_content = (params.get('utm_content') || '').trim().slice(0, 100);
    const gclid = (params.get('gclid') || '').trim().slice(0, 100);
    const fbclid = (params.get('fbclid') || '').trim().slice(0, 100);

    const rawRef = document.referrer || '';
    const refDomain = extractDomain(rawRef);
    const isInternalRef = refDomain === 'dcprosens.com' || refDomain === 'app.dcprosens.com' || refDomain === 'localhost';
    const externalRef = isInternalRef ? '' : rawRef.slice(0, 250);
    const externalRefDomain = isInternalRef ? '' : refDomain;

    const currentPath = window.location.pathname || '/';
    const existingFirstRaw = localStorage.getItem(FIRST_TOUCH_KEY);
    const existingLastRaw = sessionStorage.getItem(LAST_TOUCH_KEY);

    const hasNewCampaign = Boolean(utm_source || gclid || fbclid || externalRefDomain);
    const channel = inferChannel(utm_source, utm_medium, externalRefDomain, gclid, fbclid);

    const fresh: TrafficAttribution = {
      utm_source,
      utm_medium,
      utm_campaign,
      utm_term,
      utm_content,
      gclid,
      fbclid,
      referrer: externalRef,
      referrer_domain: externalRefDomain || 'direct',
      landing_page: currentPath,
      current_page: currentPath,
      traffic_channel: channel,
    };

    if (!existingFirstRaw) {
      localStorage.setItem(FIRST_TOUCH_KEY, JSON.stringify(fresh));
    }

    if (!existingLastRaw || hasNewCampaign) {
      sessionStorage.setItem(LAST_TOUCH_KEY, JSON.stringify(fresh));
      return fresh;
    }

    const parsedLast = JSON.parse(existingLastRaw) as TrafficAttribution;
    parsedLast.current_page = currentPath;
    return parsedLast;
  } catch {
    return null;
  }
}

export function getAttribution(): TrafficAttribution {
  const currentPath = typeof window !== 'undefined' ? (window.location.pathname || '/') : '/';
  const fallback: TrafficAttribution = {
    utm_source: '',
    utm_medium: '',
    utm_campaign: '',
    utm_term: '',
    utm_content: '',
    gclid: '',
    fbclid: '',
    referrer: '',
    referrer_domain: 'direct',
    landing_page: currentPath,
    current_page: currentPath,
    traffic_channel: 'direct / none',
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const lastRaw = sessionStorage.getItem(LAST_TOUCH_KEY);
    const firstRaw = localStorage.getItem(FIRST_TOUCH_KEY);
    const base = lastRaw
      ? (JSON.parse(lastRaw) as TrafficAttribution)
      : firstRaw
      ? (JSON.parse(firstRaw) as TrafficAttribution)
      : captureAttribution() || fallback;
    return {
      ...fallback,
      ...base,
      current_page: currentPath,
    };
  } catch {
    return fallback;
  }
}

export function trackEvent(eventName: string, params?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  const attr = getAttribution();
  const enrichedParams: Record<string, unknown> = {
    traffic_channel: attr.traffic_channel,
    traffic_source: attr.utm_source || attr.referrer_domain || 'direct',
    traffic_medium: attr.utm_medium || (attr.traffic_channel.split(' / ')[1] || 'none'),
    traffic_campaign: attr.utm_campaign || '(not set)',
    landing_page: attr.landing_page,
    conversion_page: attr.current_page,
    ...(params || {}),
  };

  if (window.gtag) {
    window.gtag('event', eventName, enrichedParams);
    return;
  }
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(['event', eventName, enrichedParams]);
}
