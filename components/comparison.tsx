'use client'

import { Check, X } from 'lucide-react'
import { useLang } from '@/lib/i18n'

type Value = boolean | string

export function Comparison() {
  const { t } = useLang()
  const c = t.comparison
  const values: [Value, Value][] = [
    [true, false],
    [true, false],
    [true, c.some],
    ['0 ₸', '10–15%'],
    [c.minutes, false],
    [true, false],
    [true, true],
  ]

  function Cell({ value }: { value: Value }) {
    if (value === true) return <Check className="mx-auto size-5 text-success" aria-label={c.yes} />
    if (value === false) return <X className="mx-auto size-5 text-destructive" aria-label={c.no} />
    return <span className="text-sm font-medium">{value}</span>
  }

  return (
    <section id="compare" className="scroll-mt-16 py-20">
      <div className="mx-auto max-w-4xl px-4">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{c.eyebrow}</p>
          <h2 className="mt-2 text-balance font-display text-2xl font-bold md:text-4xl">{c.title}</h2>
        </div>

        <div className="mt-10 overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[480px] text-left">
            <thead>
              <tr className="border-b">
                <th scope="col" className="p-4 text-sm font-medium text-muted-foreground">{c.feature}</th>
                <th scope="col" className="bg-accent/20 p-4 text-center font-display text-sm font-semibold">Тұрақ.kz</th>
                <th scope="col" className="p-4 text-center text-sm font-medium text-muted-foreground">{c.others}</th>
              </tr>
            </thead>
            <tbody>
              {c.rows.map((feature, i) => (
                <tr key={i} className="border-b last:border-0">
                  <th scope="row" className="p-4 text-sm font-medium">{feature}</th>
                  <td className="bg-accent/10 p-4 text-center"><Cell value={values[i][0]} /></td>
                  <td className="p-4 text-center text-muted-foreground"><Cell value={values[i][1]} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
