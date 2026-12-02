import type { Metadata } from 'next'
import { BookingHistoryPage } from '@/components/booking-history-page'
import { SiteFooter } from '@/components/faq-footer'
import { SiteHeader } from '@/components/site-header'
import { LanguageProvider } from '@/lib/i18n'

export const metadata: Metadata = {
  title: 'Брондау тарихы | Тұрақ.kz',
  description: 'Тұрақ.kz сайтындағы расталған автотұрақ брондауларының тарихы.',
}

export default function BookingHistoryRoute() {
  return (
    <LanguageProvider>
      <SiteHeader />
      <BookingHistoryPage />
      <SiteFooter />
    </LanguageProvider>
  )
}
