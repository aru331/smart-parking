import { SiteHeader } from '@/components/site-header'
import { Hero } from '@/components/hero'
import { BookingSection } from '@/components/booking-section'
import { Advantages } from '@/components/advantages'
import { Comparison } from '@/components/comparison'
import { Pricing } from '@/components/pricing'
import { Faq, SiteFooter } from '@/components/faq-footer'

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <BookingSection />
        <Advantages />
        <Comparison />
        <Pricing />
        <Faq />
      </main>
      <SiteFooter />
    </>
  )
}
