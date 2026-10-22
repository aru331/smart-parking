import { Check, X } from 'lucide-react'

const rows: { feature: string; us: boolean | string; others: boolean | string }[] = [
  { feature: 'Қазақша интерфейс', us: true, others: false },
  { feature: 'Нақты орынды картадан таңдау', us: true, others: false },
  { feature: 'Kaspi арқылы төлем', us: true, others: 'Кейбірінде' },
  { feature: 'Сервистік комиссия', us: '0 ₸', others: '10–15%' },
  { feature: 'Тегін бас тарту', us: '15 минут', others: false },
  { feature: 'Электромобиль зарядтау сүзгісі', us: true, others: false },
  { feature: 'Айлық абонемент', us: true, others: true },
]

function Cell({ value }: { value: boolean | string }) {
  if (value === true) return <Check className="mx-auto size-5 text-success" aria-label="Иә" />
  if (value === false) return <X className="mx-auto size-5 text-destructive" aria-label="Жоқ" />
  return <span className="text-sm font-medium">{value}</span>
}

export function Comparison() {
  return (
    <section id="compare" className="scroll-mt-16 py-20">
      <div className="mx-auto max-w-4xl px-4">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Салыстыру</p>
          <h2 className="mt-2 text-balance font-display text-2xl font-bold md:text-4xl">Тұрақ.kz және басқа сервистер</h2>
        </div>

        <div className="mt-10 overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[480px] text-left">
            <thead>
              <tr className="border-b">
                <th scope="col" className="p-4 text-sm font-medium text-muted-foreground">Мүмкіндік</th>
                <th scope="col" className="bg-accent/20 p-4 text-center font-display text-sm font-semibold">Тұрақ.kz</th>
                <th scope="col" className="p-4 text-center text-sm font-medium text-muted-foreground">Басқа сайттар</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.feature} className="border-b last:border-0">
                  <th scope="row" className="p-4 text-sm font-medium">{r.feature}</th>
                  <td className="bg-accent/10 p-4 text-center"><Cell value={r.us} /></td>
                  <td className="p-4 text-center text-muted-foreground"><Cell value={r.others} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
