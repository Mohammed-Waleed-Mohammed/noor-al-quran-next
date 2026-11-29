import type { MetadataRoute } from 'next'

import { PRIVACY_UPDATED, SITE_URL, localePath } from '@/lib/site'
import type { Path } from '@/lib/metadata'

// Every page in both languages, each listing its counterpart (hreflang).
const PAGES: { path: Path; priority: number; lastModified?: string }[] = [
  { path: '', priority: 1 },
  { path: '/privacy', priority: 0.5, lastModified: PRIVACY_UPDATED },
  { path: '/delete-account', priority: 0.3, lastModified: PRIVACY_UPDATED },
]

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap(({ path, priority, lastModified }) =>
    (['ar', 'en'] as const).map((locale) => ({
      url: `${SITE_URL}${localePath(locale, path) === '/' ? '' : localePath(locale, path)}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: path === '' ? ('weekly' as const) : ('yearly' as const),
      priority: locale === 'ar' ? priority : Math.round(priority * 90) / 100,
      alternates: {
        languages: {
          ar: `${SITE_URL}${localePath('ar', path) === '/' ? '' : localePath('ar', path)}`,
          en: `${SITE_URL}${localePath('en', path)}`,
          'x-default': `${SITE_URL}${localePath('ar', path) === '/' ? '' : localePath('ar', path)}`,
        },
      },
    })),
  )
}
