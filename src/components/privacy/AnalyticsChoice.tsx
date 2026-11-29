'use client'

import { useEffect, useState } from 'react'

import { consentDict } from '@/i18n/consent'
import { GA_ID, doNotTrack, readConsent, setConsent, type ConsentChoice } from '@/lib/analytics'
import type { Locale } from '@/lib/site'

/** Opt-in/opt-out control in the privacy policy's analytics section. */
export function AnalyticsChoice({ locale }: { locale: Locale }) {
  const t = consentDict[locale]
  const [state, setState] = useState<ConsentChoice | 'dnt' | 'off' | 'default' | null>(null)

  useEffect(() => {
    const read = () =>
      setState(!GA_ID ? 'off' : doNotTrack() ? 'dnt' : (readConsent() ?? 'default'))
    read()
    window.addEventListener('noor-consent', read)
    return () => window.removeEventListener('noor-consent', read)
  }, [])

  if (state === null) return null
  const status =
    state === 'off' ? t.statusOffSite : state === 'dnt' ? t.statusDnt : state === 'denied' ? t.statusOff : t.statusOn
  const canChange = state !== 'off' && state !== 'dnt'

  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-divider">
      <p className="font-semibold text-ink">{t.controlTitle}</p>
      <p className="mt-1" aria-live="polite">
        {status}
      </p>
      {canChange && (
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setConsent('denied')}
            disabled={state === 'denied'}
            className="rounded-xl border border-divider px-4 py-2 font-medium text-ink transition-colors hover:bg-mist disabled:opacity-50"
          >
            {t.deny}
          </button>
          <button
            type="button"
            onClick={() => setConsent('granted')}
            disabled={state === 'granted'}
            className="rounded-xl bg-periwinkle-ink px-4 py-2 font-medium text-white transition-colors hover:bg-periwinkle-deep disabled:opacity-50"
          >
            {t.allow}
          </button>
        </div>
      )}
    </div>
  )
}
