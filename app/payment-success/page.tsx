import Link from 'next/link'
import { BookingHistoryRecorder } from '@/components/booking-history-recorder'
import { getStripe } from '@/lib/stripe'
import { createAdminClient } from '@/lib/supabase/admin'
import type Stripe from 'stripe'
import type { ParkingBooking } from '@/lib/booking-history'
import type { Lang } from '@/lib/i18n'

const copy = {
  kk: {
    title: 'Төлем сәтті өтті',
    detail: 'Төлеміңіз Stripe арқылы қабылданды.',
    lot: 'Тұрақ',
    spot: 'Орын',
    duration: 'Ұзақтығы',
    plate: 'Көлік нөмірі',
    back: 'Басты бетке қайту',
    pending: 'Төлем расталмады. Stripe-тағы төлем күйін тексеріңіз немесе қайта көріңіз.',
    history: 'Брондау тарихын көру',
    qr: 'QR-кодты көрсету',
  },
  ru: {
    title: 'Оплата прошла успешно',
    detail: 'Платёж принят через Stripe.',
    lot: 'Парковка',
    spot: 'Место',
    duration: 'Длительность',
    plate: 'Госномер',
    back: 'Вернуться на главную',
    pending: 'Оплата не подтверждена. Проверьте статус платежа в Stripe или попробуйте снова.',
    history: 'История бронирований',
    qr: 'Показать QR-код',
  },
  en: {
    title: 'Payment successful',
    detail: 'Your payment was received through Stripe.',
    lot: 'Parking lot',
    spot: 'Spot',
    duration: 'Duration',
    plate: 'License plate',
    back: 'Back to home',
    pending: 'Payment is not confirmed. Check its status in Stripe or try again.',
    history: 'View booking history',
    qr: 'Show QR code',
  },
} satisfies Record<Lang, Record<string, string>>

const lotNames: Record<string, Record<Lang, string>> = {
  station: { kk: 'ЖД вокзал', ru: 'ЖД вокзал', en: 'Railway station' },
  embankment: { kk: 'Жағалау', ru: 'Набережная', en: 'Embankment' },
  airport: { kk: 'Әуежай', ru: 'Аэропорт', en: 'Airport' },
}

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[]; lang?: string | string[] }>
}) {
  const params = await searchParams
  const lang = (['kk', 'ru', 'en'].includes(String(params.lang)) ? String(params.lang) : 'kk') as Lang
  const text = copy[lang]
  const sessionId = Array.isArray(params.session_id) ? params.session_id[0] : params.session_id
  let session: Stripe.Checkout.Session | null = null

  if (sessionId && /^cs_(test_|live_)[A-Za-z0-9]+$/.test(sessionId)) {
    try {
      session = await getStripe().checkout.sessions.retrieve(sessionId)
    } catch {
      session = null
    }
  }

  const paid = session?.payment_status === 'paid'
  const metadata = session?.metadata
  const hours = Number(metadata?.hours)
  let bookingRecord: { id: string; spot_id: string; amount: number } | null = null

  if (
    paid &&
    session &&
    metadata?.bookingId &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(metadata.bookingId)
  ) {
    const supabase = createAdminClient()
    const { data: record, error: bookingError } = await supabase
      .from('bookings')
      .select('id, spot_id, amount, status')
      .eq('id', metadata.bookingId)
      .eq('stripe_session_id', session.id)
      .maybeSingle()

    if (
      !bookingError &&
      record &&
      ['pending', 'paid'].includes(record.status) &&
      session.amount_total === record.amount * 100
    ) {
      const { data: savedSpot, error: spotError } = await supabase
        .from('spots')
        .select('id, lot_id, label')
        .eq('id', record.spot_id)
        .maybeSingle()

      if (!spotError && savedSpot?.lot_id === metadata.lotId && savedSpot.label === metadata.spot) {
        const { error: paidError } = await supabase
          .from('bookings')
          .update({ status: 'paid' })
          .eq('id', record.id)
          .eq('stripe_session_id', session.id)
          .in('status', ['pending', 'paid'])

        if (!paidError) {
          const { error: spotUpdateError } = await supabase
            .from('spots')
            .update({ status: 'booked', updated_at: new Date().toISOString() })
            .eq('id', savedSpot.id)
          if (!spotUpdateError) bookingRecord = record
        }
      }
    }
  }
  const lot = metadata?.lotId && lotNames[metadata.lotId]?.[lang]
  const validHours = [1, 2, 3, 5, 8, 24].includes(hours)
  const validSpot = /^[A-C][1-8]$/.test(metadata?.spot ?? '')
  const validPlate = /^[0-9]{3}\s?[A-ZА-Я]{2,3}\s?[0-9]{2}$/i.test(metadata?.plate ?? '')
  const booking: ParkingBooking | null =
    paid &&
    session &&
    metadata &&
    lot &&
    validHours &&
    validSpot &&
    validPlate &&
    session.amount_total !== null &&
    session.amount_total > 0
      ? {
          id: session.id,
          lotId: metadata.lotId as ParkingBooking['lotId'],
          spot: metadata.spot,
          plate: metadata.plate,
          startAt: session.created * 1000,
          hours,
          amountKzt: Math.round(session.amount_total / 100),
          status: 'active',
        }
      : null

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <section className="w-full max-w-lg rounded-2xl border bg-card p-8 shadow-sm" aria-live="polite">
        {booking && <BookingHistoryRecorder booking={booking} />}
        <div className="mb-5 flex size-12 items-center justify-center rounded-full bg-success/15 text-success" aria-hidden="true">
          <span className="text-xl font-bold">{paid ? '✓' : '!'}</span>
        </div>
        <h1 className="font-display text-2xl font-bold">{paid ? text.title : text.pending}</h1>
        {paid && (
          <>
            <p className="mt-2 text-muted-foreground">{text.detail}</p>
            {lot && Number.isInteger(hours) && (
              <dl className="mt-6 space-y-3 rounded-xl bg-muted/60 p-4 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{text.lot}</dt><dd className="font-medium">{lot}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{text.spot}</dt><dd className="font-medium">{metadata?.spot}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{text.duration}</dt><dd className="font-medium">{hours} h</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{text.plate}</dt><dd className="font-medium">{metadata?.plate}</dd></div>
              </dl>
            )}
          </>
        )}
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link href="/#booking" className="inline-flex rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90">
            {text.back}
          </Link>
          {paid && booking && (
            <Link
              href={`/my-qr-code?bookingId=${encodeURIComponent(booking.id)}`}
              className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              {text.qr}
            </Link>
          )}
          {paid && (
            <Link href="/booking-history" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
              {text.history}
            </Link>
          )}
        </div>
      </section>
    </main>
  )
}
