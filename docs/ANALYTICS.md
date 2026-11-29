# Analytics (GA4) — landing site

Shared spec with the PWA (`noor-al-quran-pwa`): **one GA4 property, two web
data streams** — "Landing" (https://nooralquran.netlify.app, this repo) and
"PWA" (https://quran-noor-app.netlify.app). Event names and parameters are
identical on both so Looker Studio can combine them. Keep this file in sync
with the code.

## Setup

| What | Where |
|---|---|
| Measurement ID | `G-W6D8QQ4B2P` (Landing stream) — `FALLBACK_GA_ID` in `src/lib/analytics.ts`; `NEXT_PUBLIC_GA_MEASUREMENT_ID` (Netlify env) overrides it. **Empty = analytics completely off** (no script, no banner). |
| Loader + events | `src/components/Analytics.tsx` (mounted in `RootHtml`, every page) |
| Consent banner | `src/components/ConsentBanner.tsx`; strings in `src/i18n/consent.ts` |
| Opt-out control | `src/components/privacy/AnalyticsChoice.tsx`, in the privacy policy's "Analytics" section (`/privacy#analytics`) |

- **gtag.js** loads with `next/script` `afterInteractive` — never render-blocking.
- **Do Not Track** (`navigator.doNotTrack === '1'`): nothing loads.
- **Consent Mode v2**: default `analytics_storage: denied` (and all ad
  signals denied) for EEA + UK + CH via the `region` list; `granted`
  elsewhere; ad signals denied everywhere. A stored choice
  (`localStorage['noor_analytics_consent']`) is applied before gtag.js loads.
- **Banner**: shown only when no choice is stored *and* the browser time zone
  is European (`Europe/*` plus EEA Atlantic islands) — the client can't see
  the country, so this stands in for the region list.
- **Config**: `allow_google_signals: false`, `allow_ad_personalization_signals: false`,
  `ads_data_redaction`, cross-domain `linker: { domains: [nooralquran.netlify.app, quran-noor-app.netlify.app] }`.
  GA4 never stores IP addresses.
- **Page views**: the config call sends the first `page_view`; client-side
  route changes are counted by GA4 enhanced measurement ("Page changes based
  on browser history events", on by default). No manual page views, so no
  double counting — keep that enhanced-measurement option **on**.
- **Debugging**: add `?debug_mode=1` to any URL → events show in GA4
  **Admin → DebugView**.
- **No PII** in any event: no names, emails, account ids.

## Events

| Event | When | Parameters |
|---|---|---|
| `page_view` | load + client route change (automatic) | GA defaults |
| `cta_click` | click on any element with `data-cta-id` | `cta_id`, `cta_location`, `destination`, `language` |
| `file_download` | APK link click (GA's list doesn't include `.apk`, so sent manually, alongside `cta_click`) | `file_extension: 'apk'`, `file_name`, `link_url`, `link_text` |
| `language_change` | language switch link (`data-lang-switch`) | `from_language`, `to_language` |
| `faq_open` | FAQ `<details data-faq-id>` opened | `faq_id` |
| `section_view` | `[data-section-id]` ≥35% visible, once per page view | `section_id` |
| `outbound_click` / `click` | enhanced measurement (automatic) | GA defaults |

Tracking is attribute-driven: give a new button `data-cta-id`,
`data-cta-location` and `data-cta-destination` and it is tracked — no code.

### `cta_id`s

| `cta_id` | `cta_location` | `destination` | Element |
|---|---|---|---|
| `nav_play_store` | `nav` | `google_play` | Header Google Play button (Android/desktop) |
| `nav_open_web_app` | `nav` | `pwa` | Header button on iPhone/iPad |
| `nav_menu_play_store` | `nav` | `google_play` | Mobile menu Google Play button |
| `nav_menu_open_web_app` | `nav` | `pwa` | Mobile menu button on iPhone/iPad |
| `hero_play_store` | `hero` | `google_play` | Hero Google Play button |
| `hero_open_web_app` | `hero` | `pwa` | Hero button on iPhone/iPad |
| `hero_apk` | `hero` | `apk_download` | Hero APK download (hidden on iOS) |
| `cta_section_play_store` | `cta_section` | `google_play` | Closing section Google Play button |
| `cta_section_open_web_app` | `cta_section` | `pwa` | Closing section button on iPhone/iPad |
| `cta_section_apk` | `cta_section` | `apk_download` | Closing section APK download |
| `privacy_section_policy` | `privacy_section` | `privacy` | Home privacy card → policy |
| `faq_contact` | `faq` | `contact` | "Email us" in the FAQ |
| `footer_privacy` | `footer` | `privacy` | Footer privacy link |
| `footer_delete_account` | `footer` | `delete_account` | Footer delete-account link |
| `footer_contact` | `footer` | `contact` | Footer contact (mailto) |
| `footer_play_store` | `footer` | `google_play` | Footer Google Play link |
| `privacy_contact` | `privacy_page` | `contact` | Contact button on the privacy policy |
| `delete_account_email` | `delete_account_page` | `contact` | Deletion-request email button |

Every link to the PWA carries `utm_source=landing&utm_medium=cta&utm_campaign=<cta_id>`
(plus `install=1`), so PWA sessions are attributed to the CTA that sent them.

### `faq_id`s
`free`, `account`, `offline`, `sources`, `points`, `rankings`, `devices`, `delete_account`

### `section_id`s (home page)
`hero`, `features`, `numbers`, `app`, `privacy`, `faq`, `cta_section`

## GA4 property checklist (in the GA UI)
- Data streams: Landing + PWA in one property; enhanced measurement on.
- Admin → Data retention → event data: **14 months** (the privacy policy
  promises no longer than that).
- Admin → Data collection: Google signals **off**.
- Register custom dimensions (event-scoped) for `cta_id`, `cta_location`,
  `destination`, `language`, `faq_id`, `section_id`, `from_language`,
  `to_language` so they appear in reports and Looker Studio.
