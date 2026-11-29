// Single source for links and identity used across pages.

export type Locale = 'ar' | 'en'

/** Canonical origin. The app's About page links to this host. */
export const SITE_URL = 'https://nooralquran.netlify.app'

export const PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.qurannoor.app'

/** The web app (PWA). iPhone/iPad visitors are sent here instead of the
 *  stores; `install=1` makes it open its add-to-home-screen steps. */
export const PWA_URL = 'https://quran-noor-app.netlify.app/'
export const PWA_INSTALL_URL = `${PWA_URL}?install=1`

/** Direct sideload download. Version-agnostic on purpose. */
export const APK_URL = '/noor-al-quran.apk'

export const CONTACT_EMAIL = 'mohammed.waleed.mohammed999@gmail.com'

/** Date the privacy policy text last changed (ISO). */
export const PRIVACY_UPDATED = '2026-11-29'

export const APP_NAME = { ar: 'نور القرآن', en: 'Noor Al-Quran' } as const

/** Path of a page in a given locale. Arabic lives at the root. */
export function localePath(locale: Locale, path: '' | '/privacy' | '/delete-account' = '') {
  if (locale === 'ar') return path || '/'
  return `/en${path}`
}

export function formatDate(locale: Locale, iso: string) {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(iso))
}

/**
 * Search-engine site verification (meta tags on every page). Each console
 * gives a code when you add https://nooralquran.netlify.app as a property
 * with the "HTML tag" / "meta tag" method — paste it here and deploy.
 * Empty values are left out of the page.
 */
export const SITE_VERIFICATION = {
  /** Google Search Console. Pre-filled with the account's code from the PWA. */
  google: 'PDUXSc5C6QU8A_jK4kUoZFFgMaZ5el74VMNNwuVh4GE',
  /** Bing Webmaster Tools (msvalidate.01). Or skip it: Bing can import the
   *  site from Google Search Console instead. */
  bing: '',
  /** Yandex Webmaster (yandex-verification). */
  yandex: '',
  /** Naver Search Advisor (naver-site-verification). */
  naver: '',
}

/** IndexNow key (Bing, Yandex, Naver, Seznam…). The same value is served at
 *  /<key>.txt; `node scripts/indexnow.mjs` submits the sitemap's URLs. */
export const INDEXNOW_KEY = 'e55e9e8072029e97b597b3da620a59fb'
