'use client'

import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { ConsentBanner } from '@/components/ConsentBanner'
import { GA_ID, analyticsEnabled, bootstrapScript, track } from '@/lib/analytics'
import type { Locale } from '@/lib/site'

/**
 * GA4 for the landing site (spec shared with the PWA: docs/ANALYTICS.md).
 *
 * - Nothing loads without a Measurement ID or when Do Not Track is on.
 * - gtag.js loads after the page is interactive; Consent Mode v2 defaults
 *   are set first (denied in EEA/UK/CH until the visitor accepts).
 * - Page views: the config call sends the first one; client-side route
 *   changes are picked up by GA4 enhanced measurement ("page changes based
 *   on browser history events", on by default), so none are sent by hand.
 * - Events come from data attributes, so new elements are tracked without
 *   code: data-cta-id / data-cta-location / data-cta-destination,
 *   data-faq-id on <details>, data-section-id on sections, data-lang-switch.
 */
export function Analytics({ locale }: { locale: Locale }) {
  const [on, setOn] = useState(false)
  const [debug, setDebug] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    setOn(analyticsEnabled())
    setDebug(new URLSearchParams(location.search).get('debug_mode') === '1')
  }, [])

  // Delegated clicks (CTAs, APK download, language switch) and FAQ opens.
  useEffect(() => {
    if (!on) return
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>('[data-cta-id], [data-lang-switch]')
      if (!el) return
      const language = document.documentElement.lang || locale
      if (el.dataset.langSwitch) {
        track('language_change', { from_language: language, to_language: el.dataset.langSwitch })
        return
      }
      const destination = el.dataset.ctaDestination
      track('cta_click', {
        cta_id: el.dataset.ctaId,
        cta_location: el.dataset.ctaLocation,
        destination,
        language,
      })
      // Enhanced measurement's download list doesn't include .apk.
      if (destination === 'apk_download') {
        const href = (el as HTMLAnchorElement).href || ''
        track('file_download', {
          file_extension: 'apk',
          file_name: href.split('/').pop(),
          link_url: href,
          link_text: el.textContent?.trim().slice(0, 100),
        })
      }
    }
    // `toggle` doesn't bubble; listen in the capture phase.
    const onToggle = (e: Event) => {
      const d = e.target as HTMLElement
      if (d.tagName === 'DETAILS' && (d as HTMLDetailsElement).open && d.dataset.faqId) {
        track('faq_open', { faq_id: d.dataset.faqId })
      }
    }
    document.addEventListener('click', onClick, true)
    document.addEventListener('toggle', onToggle, true)
    return () => {
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('toggle', onToggle, true)
    }
  }, [on, locale])

  // section_view: each [data-section-id] once per page view.
  useEffect(() => {
    if (!on) return
    const seen = new Set<string>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.sectionId
          if (!entry.isIntersecting || !id || seen.has(id)) continue
          seen.add(id)
          io.unobserve(entry.target)
          track('section_view', { section_id: id })
        }
      },
      { threshold: 0.35 },
    )
    document.querySelectorAll('[data-section-id]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [on, pathname])

  if (!on) return null
  return (
    <>
      <Script id="ga-bootstrap" strategy="afterInteractive">
        {bootstrapScript(debug)}
      </Script>
      <Script
        id="ga-gtag"
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`}
      />
      <ConsentBanner locale={locale} />
    </>
  )
}
