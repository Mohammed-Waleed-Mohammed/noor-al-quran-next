// Google Analytics 4 — shared spec with the PWA (see docs/ANALYTICS.md).
// One GA4 property, two web streams ("Landing" here, "PWA" there); event
// names and parameters are identical on both sites so Looker Studio can
// line them up.

/** Landing stream Measurement ID. Public by design. Empty = analytics off. */
const FALLBACK_GA_ID = 'G-W6D8QQ4B2P'
export const GA_ID = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || FALLBACK_GA_ID).trim()

/** Cross-domain linker so a visit that continues on the PWA stays one user. */
export const LINKER_DOMAINS = ['nooralquran.netlify.app', 'quran-noor-app.netlify.app']

/**
 * Where consent is legally required before analytics cookies: EEA, UK and
 * Switzerland (ISO 3166-1 codes, as Consent Mode expects).
 */
export const CONSENT_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT',
  'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO', 'GB', 'CH',
]

/** localStorage key holding the visitor's choice: 'granted' | 'denied'. */
export const CONSENT_KEY = 'noor_analytics_consent'
export type ConsentChoice = 'granted' | 'denied'

type Gtag = (...args: unknown[]) => void
declare global {
  interface Window {
    gtag?: Gtag
    dataLayer?: unknown[]
  }
}

/** Do Not Track set → analytics never loads. */
export function doNotTrack() {
  if (typeof navigator === 'undefined') return false
  const n = navigator as Navigator & { msDoNotTrack?: string }
  return n.doNotTrack === '1' || n.msDoNotTrack === '1'
}

export function analyticsEnabled() {
  return GA_ID !== '' && !doNotTrack()
}

/** Send a GA4 event. A no-op when analytics is off. No PII, ever. */
export function track(event: string, params: Record<string, string | number | undefined> = {}) {
  if (typeof window === 'undefined' || !window.gtag) return
  window.gtag('event', event, params)
}

export function readConsent(): ConsentChoice | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY)
    return v === 'granted' || v === 'denied' ? v : null
  } catch {
    return null
  }
}

/** Store the visitor's choice and apply it to GA immediately. */
export function setConsent(choice: ConsentChoice) {
  try {
    localStorage.setItem(CONSENT_KEY, choice)
  } catch {}
  window.gtag?.('consent', 'update', { analytics_storage: choice })
  window.dispatchEvent(new Event('noor-consent'))
}

/**
 * Whether to ask: the choice isn't stored yet and the visitor is likely in a
 * consent region. The browser can't see the country, so the time zone stands
 * in (all of Europe/* plus the EEA's Atlantic islands). Over-asking in a few
 * non-EEA European zones is harmless; their choice is honoured either way.
 */
export function consentNeeded() {
  if (readConsent()) return false
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
    return /^Europe\//.test(tz) || /^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)$/.test(tz) || tz === 'Arctic/Longyearbyen'
  } catch {
    return false
  }
}

/** Every link from this site to the PWA carries UTM tags naming the CTA. */
export function withUtm(url: string, ctaId: string) {
  const u = new URL(url)
  u.searchParams.set('utm_source', 'landing')
  u.searchParams.set('utm_medium', 'cta')
  u.searchParams.set('utm_campaign', ctaId)
  return u.toString()
}

/** Inline bootstrap: runs before gtag.js loads (consent defaults first). */
export function bootstrapScript(debug: boolean) {
  const config = {
    linker: { domains: LINKER_DOMAINS },
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    ...(debug ? { debug_mode: true } : {}),
  }
  return `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', {
  ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  analytics_storage: 'denied', region: ${JSON.stringify(CONSENT_REGIONS)}, wait_for_update: 500
});
gtag('consent', 'default', {
  ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  analytics_storage: 'granted'
});
try {
  var c = localStorage.getItem(${JSON.stringify(CONSENT_KEY)});
  if (c === 'granted' || c === 'denied') gtag('consent', 'update', { analytics_storage: c });
} catch (e) {}
gtag('set', 'ads_data_redaction', true);
gtag('js', new Date());
gtag('config', ${JSON.stringify(GA_ID)}, ${JSON.stringify(config)});
`
}
