'use client'

import Image from 'next/image'
import { MapPin, Clock, ShieldCheck } from 'lucide-react'
import { useLang } from '@/lib/i18n'

export function Hero({
  totalFreeSpots,
  stationFreeSpots,
  lotCount,
  totalSpots,
}: {
  totalFreeSpots: number
  stationFreeSpots: number
  lotCount: number
  totalSpots: number
}) {
  const { t } = useLang()
  const h = t.hero
  const stats = [
    { value: String(lotCount), label: h.stats[0] },
    { value: String(totalSpots), label: h.stats[1] },
    { value: `30 ${h.sec}`, label: h.stats[2] },
  ]

  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-2 md:items-center md:py-20">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-xs text-primary-foreground/80">
            <span className="size-2 rounded-full bg-success" aria-hidden="true" />
            {h.badge(totalFreeSpots)}
          </p>
          <h1 className="text-balance font-display text-3xl font-bold leading-tight md:text-5xl">
            {h.titleA}
            <span className="text-accent">{h.titleB}</span>
          </h1>
          <p className="mt-5 max-w-lg text-pretty leading-relaxed text-primary-foreground/75">{h.text}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#booking"
              className="rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground transition-opacity hover:opacity-90"
            >
              {h.find}
            </a>
            <a
              href="#advantages"
              className="rounded-lg border border-white/20 px-6 py-3 font-semibold transition-colors hover:bg-white/10"
            >
              {h.why}
            </a>
          </div>

          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-2xl font-bold text-accent">{s.value}</dd>
                <dd className="text-xs text-primary-foreground/60">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-2xl border border-white/10">
            <Image
              src="/images/parking-hero.png"
              alt={h.imageAlt}
              width={800}
              height={800}
              priority
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-6 left-4 right-4 rounded-xl bg-card p-4 text-card-foreground shadow-xl md:left-auto md:right-6 md:w-72">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <MapPin className="size-4 text-accent" aria-hidden="true" />
              {h.cardPlace}
            </div>
            <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="size-4" aria-hidden="true" /> 24/7
              </span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="size-4" aria-hidden="true" /> {h.guarded}
              </span>
              <span className="font-semibold text-success">{stationFreeSpots} {h.free}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
