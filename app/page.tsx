import { SiteHeader } from '@/components/site-header'
import { Hero } from '@/components/hero'
import { BookingSection } from '@/components/booking-section'
import { Advantages } from '@/components/advantages'
import { Comparison } from '@/components/comparison'
import { Pricing } from '@/components/pricing'
import { Faq, SiteFooter } from '@/components/faq-footer'
import { LanguageProvider } from '@/lib/i18n'
import { getParkingPageData } from '@/lib/parking-data'
import { AutoRefresh } from '@/components/auto-refresh'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const parking = await getParkingPageData()

  return (
    <LanguageProvider>
      <AutoRefresh seconds={5} />
      <SiteHeader />
      <main>
        <Hero
          totalFreeSpots={parking.totalFreeSpots}
          stationFreeSpots={parking.stationFreeSpots}
          lotCount={parking.lots.length}
          totalSpots={parking.lots.reduce((sum, lot) => sum + lot.spots.length, 0)}
        />
        <BookingSection lots={parking.lots} />
        <Advantages />
        <Comparison />
        <Pricing />
        <Faq />
      </main>
      <SiteFooter />
    </LanguageProvider>
  )
}
