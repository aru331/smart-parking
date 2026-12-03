'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Download, QrCode } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useLang, type Lang } from '@/lib/i18n'
import { getBookingHistory, type ParkingBooking } from '@/lib/booking-history'

const copy: Record<Lang, {
  title: string
  eyebrow: string
  description: string
  loading: string
  empty: string
  book: string
  back: string
  download: string
  location: string
  spot: string
  plate: string
  date: string
  time: string
  bookingId: string
}> = {
  kk: {
    title: 'Менің QR-кодым',
    eyebrow: 'Брондауға арналған код',
    description: 'Тұраққа кіргенде осы QR-кодты көрсетіңіз. Кодта тек брондау идентификаторы бар.',
    loading: 'QR-код дайындалуда…',
    empty: 'Алдымен тұрақ орнын брондаңыз',
    book: 'Тұрақ орнын брондау',
    back: 'Брондау тарихына қайту',
    download: 'QR-кодты жүктеу',
    location: 'Тұрақ орны',
    spot: 'Тұрақ орнының нөмірі',
    plate: 'Көлік нөмірі',
    date: 'Брондау күні',
    time: 'Брондалған уақыт',
    bookingId: 'Брондау ID',
  },
  ru: {
    title: 'Мой QR-код',
    eyebrow: 'Код бронирования',
    description: 'Покажите этот QR-код при въезде. Он содержит только идентификатор бронирования.',
    loading: 'Подготавливаем QR-код…',
    empty: 'Сначала забронируйте парковочное место',
    book: 'Забронировать место',
    back: 'Вернуться к истории бронирований',
    download: 'Скачать QR-код',
    location: 'Парковка',
    spot: 'Номер места',
    plate: 'Номер автомобиля',
    date: 'Дата бронирования',
    time: 'Забронированное время',
    bookingId: 'ID бронирования',
  },
  en: {
    title: 'My QR code',
    eyebrow: 'Booking access code',
    description: 'Show this QR code when entering the parking lot. It contains only the booking identifier.',
    loading: 'Preparing your QR code…',
    empty: 'Book a parking space first',
    book: 'Book a parking space',
    back: 'Back to booking history',
    download: 'Download QR code',
    location: 'Parking location',
    spot: 'Parking space number',
    plate: 'Vehicle plate number',
    date: 'Booking date',
    time: 'Reserved time',
    bookingId: 'Booking ID',
  },
}

const lotNames: Record<ParkingBooking['lotId'], Record<Lang, string>> = {
  station: { kk: 'Теміржол вокзалы', ru: 'Железнодорожный вокзал', en: 'Railway station' },
  embankment: { kk: 'Жағалау', ru: 'Набережная', en: 'Embankment' },
  airport: { kk: 'Әуежай', ru: 'Аэропорт', en: 'Airport' },
}

const locales: Record<Lang, string> = { kk: 'kk-KZ', ru: 'ru-KZ', en: 'en-GB' }
const monthNames: Record<Lang, string[]> = {
  kk: ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
}

export function BookingQrPage() {
  const { lang } = useLang()
  const text = copy[lang]
  const [booking, setBooking] = useState<ParkingBooking | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const requestedId = new URLSearchParams(window.location.search).get('bookingId')
    const history = getBookingHistory()
    setBooking(requestedId ? history.find((item) => item.id === requestedId) ?? null : history[0] ?? null)
    setLoaded(true)
  }, [])

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    return `${date.getDate()} ${monthNames[lang][date.getMonth()]} ${date.getFullYear()}`
  }

  const formatTime = (timestamp: number) =>
    new Intl.DateTimeFormat(locales[lang], { hour: '2-digit', minute: '2-digit' }).format(timestamp)

  function downloadQr() {
    const svg = document.getElementById('turaq-booking-qr')
    if (!(svg instanceof SVGSVGElement) || !booking) return

    const source = new XMLSerializer().serializeToString(svg)
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' })
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = 'turaq-booking-qr.svg'
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  }

  return (
    <main className="min-h-[70vh] py-12 md:py-16">
      <div className="mx-auto max-w-5xl px-4">
        <Link href="/booking-history" className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-primary transition-colors hover:text-primary/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ArrowLeft aria-hidden="true" className="size-4" />
          {text.back}
        </Link>

        <header className="mt-8 max-w-2xl">
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            <QrCode aria-hidden="true" className="size-4" />
            {text.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">{text.title}</h1>
          <p className="mt-3 text-muted-foreground">{text.description}</p>
        </header>

        {!loaded ? (
          <p className="mt-10 rounded-2xl border bg-card p-8 text-center text-muted-foreground" role="status" aria-live="polite">
            {text.loading}
          </p>
        ) : !booking ? (
          <section className="mt-10 flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-14 text-center" aria-labelledby="booking-qr-empty">
            <span className="flex size-14 items-center justify-center rounded-full bg-accent/30 text-primary" aria-hidden="true">
              <QrCode className="size-7" />
            </span>
            <h2 id="booking-qr-empty" className="mt-5 font-display text-xl font-semibold">{text.empty}</h2>
            <Link href="/#booking" className="mt-6 inline-flex rounded-lg bg-accent px-5 py-3 font-semibold text-accent-foreground transition-opacity hover:opacity-90">
              {text.book}
            </Link>
          </section>
        ) : (
          <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)]">
            <article className="flex flex-col items-center rounded-2xl border bg-card p-6 text-center shadow-sm md:p-8">
              <div className="rounded-2xl bg-background p-4">
                <QRCodeSVG
                  id="turaq-booking-qr"
                  value={booking.id}
                  size={240}
                  level="M"
                  includeMargin
                  title={`${text.title}: ${booking.id}`}
                  className="h-auto max-w-full"
                />
              </div>
              <p className="mt-4 max-w-sm text-sm text-muted-foreground">{text.description}</p>
              <button
                type="button"
                onClick={downloadQr}
                className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 font-semibold text-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Download aria-hidden="true" className="size-4" />
                {text.download}
              </button>
            </article>

            <article className="rounded-2xl border bg-card p-6 shadow-sm md:p-8">
              <h2 className="font-display text-xl font-semibold">{text.title}</h2>
              <dl className="mt-5 grid gap-4">
                <BookingDetail label={text.location} value={lotNames[booking.lotId][lang]} />
                <BookingDetail label={text.spot} value={booking.spot} />
                <BookingDetail label={text.plate} value={booking.plate} />
                <BookingDetail label={text.date} value={formatDate(booking.startAt)} />
                <BookingDetail label={text.time} value={`${formatTime(booking.startAt)} – ${formatTime(booking.startAt + booking.hours * 60 * 60 * 1000)}`} />
                <BookingDetail label={text.bookingId} value={booking.id} />
              </dl>
            </article>
          </section>
        )}
      </div>
    </main>
  )
}

function BookingDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 border-b pb-3 last:border-0 last:pb-0">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-all text-sm font-semibold text-foreground">{value}</dd>
    </div>
  )
}
