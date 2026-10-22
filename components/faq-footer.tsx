import { ChevronDown } from 'lucide-react'
import { Logo } from '@/components/logo'

const faqs = [
  { q: 'Брондаудан бас тартуға бола ма?', a: 'Иә, брондаудан кейін 15 минут ішінде тегін бас тартып, ақшаңызды толық қайтара аласыз.' },
  { q: 'Қандай төлем тәсілдері бар?', a: 'Kaspi Pay, Halyk Bank, Visa және Mastercard карталары қабылданады.' },
  { q: 'Уақытым біткенде не болады?', a: 'Аяқталуына 15 минут қалғанда SMS келеді. Қосымшадан бір батырмамен уақытты ұзартуға болады.' },
  { q: 'Шлагбаумнан қалай өтемін?', a: 'Камера көлік нөміріңізді автоматты түрде таниды. Қажет болса, QR кодты көрсетсеңіз жеткілікті.' },
]

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-16 py-20">
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="text-center font-display text-2xl font-bold md:text-4xl">Жиі қойылатын сұрақтар</h2>
        <div className="mt-10 divide-y rounded-2xl border bg-card">
          {faqs.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {f.q}
                <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo />
          <p className="mt-2 text-sm text-primary-foreground/60">Қазақстандағы ақылды автотұрақ платформасы</p>
        </div>
        <address className="text-sm not-italic text-primary-foreground/70">
          <a href="tel:+77001234567" className="block hover:text-accent">+7 700 123 45 67</a>
          <a href="mailto:info@turaq.kz" className="block hover:text-accent">info@turaq.kz</a>
        </address>
        <p className="text-xs text-primary-foreground/50">© 2026 Тұрақ.kz. Барлық құқықтар қорғалған.</p>
      </div>
    </footer>
  )
}
