import { homeDict } from '@/i18n/home'
import { APP_NAME, PLAY_URL, PWA_URL, SITE_URL, localePath, type Locale } from '@/lib/site'

// schema.org JSON-LD for the home page: the website, the app, and the FAQ.
// Only facts the page itself states — no ratings, review counts or download
// numbers (we don't publish any, so we don't claim any).
export function StructuredData({ locale }: { locale: Locale }) {
  const t = homeDict[locale]
  const url = `${SITE_URL}${localePath(locale) === '/' ? '' : localePath(locale)}`
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: APP_NAME[locale],
        alternateName: APP_NAME[locale === 'ar' ? 'en' : 'ar'],
        inLanguage: ['ar', 'en'],
      },
      {
        '@type': 'MobileApplication',
        '@id': `${SITE_URL}/#app`,
        name: APP_NAME[locale],
        alternateName: APP_NAME[locale === 'ar' ? 'en' : 'ar'],
        description: t.meta.description,
        url,
        image: `${SITE_URL}/icon-512.png`,
        operatingSystem: 'Android, iOS (web app)',
        applicationCategory: 'LifestyleApplication',
        inLanguage: ['ar', 'en'],
        installUrl: PLAY_URL,
        sameAs: [PLAY_URL, PWA_URL],
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        featureList: Object.values(t.features.items).map((f) => f.title),
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: locale,
        mainEntity: t.faq.items.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  }
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe here except for "<", which is escaped.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, '\\u003c') }}
    />
  )
}
