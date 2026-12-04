import type { Metadata } from 'next'
import { NotificationsPage } from '@/components/notifications-page'
import { SiteFooter } from '@/components/faq-footer'
import { SiteHeader } from '@/components/site-header'
import { LanguageProvider } from '@/lib/i18n'

export const metadata: Metadata = {
  title: 'Хабарландырулар | Тұрақ.kz',
  description: 'Брондауыңыз бен тұрақ уақыты туралы хабарландырулар.',
}

export default function NotificationsRoute() {
  return (
    <LanguageProvider>
      <SiteHeader />
      <NotificationsPage />
      <SiteFooter />
    </LanguageProvider>
  )
}
