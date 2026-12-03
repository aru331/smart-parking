import type { Metadata } from 'next'
import { GpsNavigationPage } from '@/components/gps-navigation-page'
import { SiteFooter } from '@/components/faq-footer'
import { SiteHeader } from '@/components/site-header'
import { isParkingLotId } from '@/lib/parking-locations'
import { LanguageProvider } from '@/lib/i18n'

export const metadata: Metadata = {
  title: 'GPS навигация | Тұрақ.kz',
  description: 'Ақтаудағы таңдалған автотұраққа GPS арқылы бағыт алыңыз.',
}

type GpsNavigationRouteProps = {
  searchParams: Promise<{ lotId?: string | string[] }>
}

export default async function GpsNavigationRoute({ searchParams }: GpsNavigationRouteProps) {
  const { lotId } = await searchParams
  const requestedLotId = Array.isArray(lotId) ? lotId[0] : lotId
  const initialLotId = isParkingLotId(requestedLotId) ? requestedLotId : 'station'

  return (
    <LanguageProvider>
      <SiteHeader />
      <GpsNavigationPage initialLotId={initialLotId} />
      <SiteFooter />
    </LanguageProvider>
  )
}
