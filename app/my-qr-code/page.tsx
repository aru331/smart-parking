import type { Metadata } from 'next'
import { BookingQrPage } from '@/components/booking-qr-page'
import { SiteFooter } from '@/components/faq-footer'
import { SiteHeader } from '@/components/site-header'
import { LanguageProvider } from '@/lib/i18n'

export const metadata: Metadata = {
  title: 'Менің QR-кодым | Тұрақ.kz',
  description: 'Тұрақ.kz брондауыңыздың QR-кодын көрсетіп немесе жүктеп алыңыз.',
}

export default function BookingQrRoute() {
  return (
    <LanguageProvider>
      <SiteHeader />
      <BookingQrPage />
      <SiteFooter />
    </LanguageProvider>
  )
}
