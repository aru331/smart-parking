import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const steps = [
  { n: '01', title: 'Тұрақты табыңыз', text: 'Қаланы таңдап, жақын маңдағы бос орындарды көріңіз.' },
  { n: '02', title: 'Орынды брондаңыз', text: 'Картадан нақты орынды және уақытты белгілеңіз.' },
  { n: '03', title: 'QR арқылы кіріңіз', text: 'Шлагбаум нөміріңізді автоматты түрде таниды.' },
]

const plans = [
  { name: 'Сағаттық', price: '200 ₸', unit: '/ сағаттан', features: ['Кез келген тұрақ', '15 минут тегін бас тарту', 'Kaspi төлемі'], featured: false },
  { name: 'Күндік', price: '2 900 ₸', unit: '/ күн', features: ['24 сағат шектеусіз', '40% үнемдеу', 'Кіру-шығу шексіз', 'SMS еске салғыш'], featured: true },
  { name: 'Айлық абонемент', price: '35 000 ₸', unit: '/ ай', features: ['Тұрақты бекітілген орын', 'ЭК зарядтау тегін', 'Жеке менеджер'], featured: false },
]

export function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-16 bg-primary py-20 text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-balance font-display text-2xl font-bold md:text-4xl">Қалай жұмыс істейді?</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="border-t border-white/15 pt-5">
              <span className="font-display text-sm text-accent">{s.n}</span>
              <h3 className="mt-2 font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-primary-foreground/65">{s.text}</p>
            </li>
          ))}
        </ol>

        <h2 className="mt-20 text-balance font-display text-2xl font-bold md:text-4xl">Ашық бағалар</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.name}
              className={cn(
                'flex flex-col rounded-2xl border p-6',
                p.featured ? 'border-accent bg-accent text-accent-foreground' : 'border-white/15 bg-white/5',
              )}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{p.name}</h3>
                {p.featured && <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs text-primary-foreground">Танымал</span>}
              </div>
              <p className="mt-4">
                <span className="font-display text-3xl font-bold">{p.price}</span>{' '}
                <span className="text-sm opacity-70">{p.unit}</span>
              </p>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                {p.features.map((f) => (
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
                  p.featured ? 'bg-primary text-primary-foreground' : 'bg-accent text-accent-foreground',
                )}
              >
                Таңдау
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
