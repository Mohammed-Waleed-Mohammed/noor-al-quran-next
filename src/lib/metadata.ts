import type { Metadata, Viewport } from 'next'

import { homeDict } from '@/i18n/home'
import { APP_NAME, SITE_URL, SITE_VERIFICATION, localePath, type Locale } from '@/lib/site'

export type Path = '' | '/privacy' | '/delete-account'

export const viewport: Viewport = {
  themeColor: '#141B3D',
  colorScheme: 'dark',
}

const ogLocale = (locale: Locale) => (locale === 'ar' ? 'ar_AR' : 'en_US')
const ogImage = (locale: Locale) => ({
  url: `/og/og-${locale}.png`,
  width: 1200,
  height: 630,
  alt: homeDict[locale].meta.ogTagline,
})

function verification(): Metadata['verification'] {
  const { google, bing, yandex, naver } = SITE_VERIFICATION
  const other: Record<string, string> = {}
  if (bing) other['msvalidate.01'] = bing
  if (naver) other['naver-site-verification'] = naver
  return {
    ...(google ? { google } : {}),
    ...(yandex ? { yandex } : {}),
    ...(Object.keys(other).length ? { other } : {}),
  }
}

/** Root metadata for a locale's layout (defaults every page inherits). */
export function rootMetadata(locale: Locale): Metadata {
  const t = homeDict[locale].meta
  return {
    metadataBase: new URL(SITE_URL),
    title: { template: `%s · ${APP_NAME[locale]}`, default: t.title },
    description: t.description,
    applicationName: APP_NAME[locale],
    authors: [{ name: APP_NAME[locale] }],
    creator: APP_NAME[locale],
    formatDetection: { telephone: false, email: false, address: false },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
    verification: verification(),
  }
}

/**
 * Full per-page metadata: title, description, canonical + hreflang, and
 * Open Graph / Twitter cards that match the page (Next replaces — doesn't
 * merge — openGraph from the layout, so every page sets all of it).
 */
export function pageMetadata(
  locale: Locale,
  path: Path,
  { title, description }: { title?: string; description: string },
): Metadata {
  const name = APP_NAME[locale]
  const fullTitle = title ? `${title} · ${name}` : homeDict[locale].meta.title
  const url = localePath(locale, path)
  return {
    ...(title ? { title } : { title: { absolute: fullTitle } }),
    description,
    alternates: {
      canonical: url,
      languages: {
        ar: localePath('ar', path),
        en: localePath('en', path),
        'x-default': localePath('ar', path),
      },
    },
    openGraph: {
      type: 'website',
      siteName: name,
      title: fullTitle,
      description,
      url,
      locale: ogLocale(locale),
      alternateLocale: ogLocale(locale === 'ar' ? 'en' : 'ar'),
      images: [ogImage(locale)],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [ogImage(locale).url],
    },
  }
}
