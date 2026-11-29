'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import { consentDict } from '@/i18n/consent'
import { consentNeeded, setConsent } from '@/lib/analytics'
import { localePath, type Locale } from '@/lib/site'

/**
 * Calm bottom card asking for analytics consent — only where it's needed
 * (see consentNeeded) and only until the visitor chooses. The choice is kept
 * in localStorage and can be changed on the privacy page.
 */
export function ConsentBanner({ locale }: { locale: Locale }) {
  const t = consentDict[locale]
  const [show, setShow] = useState(false)

  useEffect(() => setShow(consentNeeded()), [])
  if (!show) return null

  const choose = (choice: 'granted' | 'denied') => {
    setConsent(choice)
    setShow(false)
  }

  return (
    <div
      role="region"
      aria-label={t.label}
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl sm:bottom-5"
    >
      <div className="glass rounded-3xl p-5 text-sm shadow-[0_24px_60px_-20px_rgba(5,8,25,0.9)] sm:p-6">
        <p className="leading-relaxed text-on-night">
          {t.banner}{' '}
          <Link
            href={`${localePath(locale, '/privacy')}#analytics`}
            className="font-semibold text-ice underline-offset-4 hover:underline"
          >
            {t.learnMore}
          </Link>
        </p>
        <div className="mt-4 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => choose('denied')}
            className="rounded-xl border border-pearl/20 px-4 py-2 font-medium text-on-night transition-colors hover:bg-navy/60"
          >
            {t.decline}
          </button>
          <button
            type="button"
            onClick={() => choose('granted')}
            className="rounded-xl bg-periwinkle-ink px-4 py-2 font-medium text-white transition-colors hover:bg-periwinkle-deep"
          >
            {t.accept}
          </button>
        </div>
      </div>
    </div>
  )
}
