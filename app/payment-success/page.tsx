import Link from 'next/link'
import { stripe } from '@/lib/stripe'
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
  let session: Awaited<ReturnType<typeof stripe.checkout.sessions.retrieve>> | null = null

  if (sessionId && /^cs_(test_|live_)[A-Za-z0-9]+$/.test(sessionId)) {
    try {
      session = await stripe.checkout.sessions.retrieve(sessionId)
    } catch {
      session = null
    }
  }

  const paid = session?.payment_status === 'paid'
  const metadata = session?.metadata
  const hours = Number(metadata?.hours)
  const lot = metadata?.lotId && lotNames[metadata.lotId]?.[lang]

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <section className="w-full max-w-lg rounded-2xl border bg-card p-8 shadow-sm" aria-live="polite">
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
        <Link href="/#booking" className="mt-7 inline-flex rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90">
          {text.back}
        </Link>
      </section>
    </main>
  )
}
