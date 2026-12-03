'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, CalendarDays, CarFront, Clock3, CreditCard, History, LoaderCircle, MapPin, QrCode, type LucideIcon } from 'lucide-react'
import { cancelParkingBooking } from '@/app/actions/cancel-booking'
import { useLang } from '@/lib/i18n'
import { getBookingHistory, markBookingCancelled, type BookingStatus, type ParkingBooking } from '@/lib/booking-history'
import { cn } from '@/lib/utils'

const lotNames = {
  station: { kk: 'Теміржол вокзалы', ru: 'Железнодорожный вокзал', en: 'Railway station' },
  embankment: { kk: 'Жағалау', ru: 'Набережная', en: 'Embankment' },
  airport: { kk: 'Әуежай', ru: 'Аэропорт', en: 'Airport' },
}

const localeByLanguage = { kk: 'kk-KZ', ru: 'ru-KZ', en: 'en-GB' } as const
const monthNames = {
  kk: ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
} as const

const CANCELLATION_WINDOW_MS = 15 * 60 * 1000

function statusFor(booking: ParkingBooking, now: number): BookingStatus {
  if (booking.status === 'cancelled') return 'cancelled'
  return booking.startAt + booking.hours * 60 * 60 * 1000 <= now ? 'completed' : 'active'
}

export function BookingHistoryPage() {
  const { lang, t } = useLang()
  const [bookings, setBookings] = useState<ParkingBooking[]>([])
  const [loaded, setLoaded] = useState(false)
  const [now, setNow] = useState(0)
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const [cancellingId, setCancellingId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ bookingId: string; message: string; error: boolean } | null>(null)
  const h = t.history
  const locale = localeByLanguage[lang]

  useEffect(() => {
    setBookings(getBookingHistory())
    setNow(Date.now())
    setLoaded(true)
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const formatTime = (timestamp: number) =>
    new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(timestamp)

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    return `${date.getDate()} ${monthNames[lang][date.getMonth()]} ${date.getFullYear()}`
  }

  const formatPrice = (amount: number) => `${new Intl.NumberFormat(locale).format(amount)} ₸`

  async function requestCancellation(booking: ParkingBooking) {
    if (!booking.cancelToken || cancellingId) return
    setCancellingId(booking.id)
    setFeedback(null)

    try {
      const result = await cancelParkingBooking(booking.id, booking.cancelToken)
      if (!result.ok) {
        setFeedback({
          bookingId: booking.id,
          message: result.reason === 'expired' ? h.cancelExpired : h.cancelError,
          error: true,
        })
        return
      }

      setBookings((current) => current.map((saved) => saved.id === booking.id ? { ...saved, status: 'cancelled' } : saved))
      setNow(Date.now())
      const savedLocally = markBookingCancelled(booking.id)
      setFeedback({
        bookingId: booking.id,
        message: !savedLocally ? h.cancelSaveError : result.refundStatus === 'pending' ? h.refundPending : h.cancelSuccess,
        error: !savedLocally,
      })
    } catch {
      setFeedback({ bookingId: booking.id, message: h.cancelError, error: true })
    } finally {
      setCancellingId(null)
      setConfirmingId(null)
    }
  }

  return (
    <main className="min-h-[70vh] py-12 md:py-16">
      <div className="mx-auto max-w-5xl px-4">
        <Link href="/#booking" className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-primary transition-colors hover:text-primary/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ArrowLeft aria-hidden="true" className="size-4" />
          {h.back}
        </Link>

        <header className="mt-8 max-w-2xl">
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            <History aria-hidden="true" className="size-4" />
            {h.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">{h.title}</h1>
          <p className="mt-3 text-muted-foreground">{h.description}</p>
        </header>

        {!loaded ? (
          <p className="mt-10 rounded-2xl border bg-card p-8 text-center text-muted-foreground" role="status" aria-live="polite">
            {h.loading}
          </p>
        ) : bookings.length === 0 ? (
          <section className="mt-10 flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-14 text-center" aria-labelledby="booking-history-empty">
            <span className="flex size-14 items-center justify-center rounded-full bg-accent/30 text-primary" aria-hidden="true">
              <History className="size-7" />
            </span>
            <h2 id="booking-history-empty" className="mt-5 font-display text-xl font-semibold">{h.empty}</h2>
            <Link href="/#booking" className="mt-6 inline-flex rounded-lg bg-accent px-5 py-3 font-semibold text-accent-foreground transition-opacity hover:opacity-90">
              {h.back}
            </Link>
          </section>
        ) : (
          <ul className="mt-8 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2" aria-label={h.title}>
            {bookings.map((booking) => {
              const status = statusFor(booking, now)
              const endAt = booking.startAt + booking.hours * 60 * 60 * 1000
              const statusStyles = {
                active: 'border-success/30 bg-success/10 text-success',
                completed: 'border-border bg-muted text-muted-foreground',
                cancelled: 'border-destructive/30 bg-destructive/10 text-destructive',
              }
              const canCancel = status === 'active' && Boolean(booking.cancelToken) && now < booking.startAt + CANCELLATION_WINDOW_MS

              return (
                <li key={booking.id}>
                  <article className="h-full rounded-2xl border bg-card p-5 shadow-sm md:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary" aria-hidden="true">
                          <MapPin className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <h2 className="break-words font-display text-sm font-semibold leading-snug sm:text-base md:text-lg">{lotNames[booking.lotId][lang]}</h2>
                          <p className="mt-1 text-sm text-muted-foreground">{h.lot}</p>
                        </div>
                      </div>
                      <span className={cn('shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold', statusStyles[status])}>
                        {h.statuses[status]}
                      </span>
                    </div>

                    <dl className="mt-5 grid grid-cols-1 gap-4 border-t pt-5 sm:grid-cols-2">
                      <BookingDetail icon={CarFront} label={h.spot} value={booking.spot} />
                      <BookingDetail icon={CarFront} label={h.plate} value={booking.plate} />
                      <BookingDetail icon={CalendarDays} label={h.date} value={formatDate(booking.startAt)} />
                      <BookingDetail icon={Clock3} label={h.time} value={`${formatTime(booking.startAt)} – ${formatTime(endAt)}`} />
                      <BookingDetail icon={CreditCard} label={h.price} value={formatPrice(booking.amountKzt)} strong />
                    </dl>

                    <div className="mt-5 flex flex-wrap gap-3 border-t pt-4">
                      <Link
                        href={`/my-qr-code?bookingId=${encodeURIComponent(booking.id)}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <QrCode aria-hidden="true" className="size-4" />
                        {h.qrShow}
                      </Link>
                    </div>

                    {canCancel && (
                      <div className="mt-5 border-t pt-4">
                        {confirmingId === booking.id ? (
                          <div>
                            <p className="text-sm text-muted-foreground">{h.confirmCancel}</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => void requestCancellation(booking)}
                                disabled={cancellingId === booking.id}
                                className="inline-flex items-center gap-2 rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {cancellingId === booking.id && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
                                {cancellingId === booking.id ? h.cancelling : h.confirm}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmingId(null)}
                                disabled={cancellingId === booking.id}
                                className="rounded-lg border px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {h.keep}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setFeedback(null)
                              setConfirmingId(booking.id)
                            }}
                            className="rounded-lg border border-destructive/30 px-4 py-2 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {h.cancel}
                          </button>
                        )}
                      </div>
                    )}
                    {feedback?.bookingId === booking.id && (
                      <p className={cn('mt-3 text-sm', feedback.error ? 'text-destructive' : 'text-success')} role={feedback.error ? 'alert' : 'status'} aria-live="polite">
                        {feedback.message}
                      </p>
                    )}
                  </article>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </main>
  )
}

function BookingDetail({
  icon: Icon,
  label,
  value,
  strong = false,
}: {
  icon: LucideIcon
  label: string
  value: string
  strong?: boolean
}) {
  return (
    <div className="flex min-w-0 items-start gap-2.5">
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className={cn('mt-1 break-words text-sm', strong ? 'font-semibold text-foreground' : 'font-medium')}>{value}</dd>
      </div>
    </div>
  )
}
