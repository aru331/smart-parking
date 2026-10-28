'use client'

import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useLang } from '@/lib/i18n'

const prices = ['200 ₸', '2 900 ₸', '35 000 ₸']
const featuredIndex = 1

export function Pricing() {
  const { t } = useLang()
  const p = t.pricing

  return (
    <section id="pricing" className="scroll-mt-16 bg-primary py-20 text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-balance font-display text-2xl font-bold md:text-4xl">{p.how}</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {p.steps.map(([title, text], i) => (
            <li key={i} className="border-t border-white/15 pt-5">
              <span className="font-display text-sm text-accent">{`0${i + 1}`}</span>
              <h3 className="mt-2 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-primary-foreground/65">{text}</p>
            </li>
          ))}
        </ol>

        <h2 className="mt-20 text-balance font-display text-2xl font-bold md:text-4xl">{p.title}</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {p.plans.map((plan, i) => {
            const featured = i === featuredIndex
            return (
              <div
                key={i}
                className={cn(
                  'flex flex-col rounded-2xl border p-6',
                  featured ? 'border-accent bg-accent text-accent-foreground' : 'border-white/15 bg-white/5',
                )}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{plan.name}</h3>
                  {featured && <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs text-primary-foreground">{p.popular}</span>}
                </div>
                <p className="mt-4">
                  <span className="font-display text-3xl font-bold">{prices[i]}</span>{' '}
                  <span className="text-sm opacity-70">{plan.unit}</span>
                </p>
                <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="size-4 shrink-0" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
                <a
                  href="#booking"
                  className={cn(
                    'mt-6 rounded-lg py-2.5 text-center text-sm font-semibold transition-opacity hover:opacity-90',
                    featured ? 'bg-primary text-primary-foreground' : 'bg-accent text-accent-foreground',
                  )}
                >
                  {p.choose}
                </a>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
