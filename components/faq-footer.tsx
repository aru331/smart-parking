'use client'

import { ChevronDown } from 'lucide-react'
import { Logo } from '@/components/logo'
import { useLang } from '@/lib/i18n'

export function Faq() {
  const { t } = useLang()

  return (
    <section id="faq" className="scroll-mt-16 py-20">
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="text-center font-display text-2xl font-bold md:text-4xl">{t.faq.title}</h2>
        <div className="mt-10 divide-y rounded-2xl border bg-card">
          {t.faq.items.map(([q, a], i) => (
            <details key={i} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {q}
                <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function SiteFooter() {
  const { t } = useLang()

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo />
          <p className="mt-2 text-sm text-primary-foreground/60">{t.footer.tagline}</p>
        </div>
        <address className="text-sm not-italic text-primary-foreground/70">
          <a href="tel:+77001234567" className="block hover:text-accent">+7 700 123 45 67</a>
          <a href="mailto:info@turaq.kz" className="block hover:text-accent">info@turaq.kz</a>
        </address>
        <p className="text-xs text-primary-foreground/50">{t.footer.rights}</p>
      </div>
    </footer>
  )
}
