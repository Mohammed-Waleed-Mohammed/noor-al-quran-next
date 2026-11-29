import type { Metadata } from 'next'

import { HomePage } from '@/components/home/HomePage'
import { homeDict } from '@/i18n/home'
import { pageMetadata } from '@/lib/metadata'

export const revalidate = 604800

export const metadata: Metadata = pageMetadata('ar', '', { description: homeDict.ar.meta.description })

export default function Page() {
  return <HomePage locale="ar" />
}
