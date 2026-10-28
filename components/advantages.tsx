'use client'

import { Languages, Map, Wallet, Zap, Camera, BadgePercent } from 'lucide-react'
import { useLang } from '@/lib/i18n'

const icons = [Languages, Map, Wallet, BadgePercent, Zap, Camera]

export function Advantages() {
  const { t } = useLang()

  return (
    <section id="advantages" className="scroll-mt-16 bg-secondary py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{t.advantages.eyebrow}</p>
          <h2 className="mt-2 text-balance font-display text-2xl font-bold md:text-4xl">{t.advantages.title}</h2>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.advantages.items.map(([title, text], i) => {
            const Icon = icons[i]
            return (
              <li key={i} className="rounded-2xl border bg-card p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
