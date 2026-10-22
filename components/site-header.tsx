'use client'

import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Logo } from '@/components/logo'

const links = [
  { href: '#booking', label: 'Тұрақтар' },
  { href: '#advantages', label: 'Артықшылықтар' },
  { href: '#compare', label: 'Салыстыру' },
  { href: '#pricing', label: 'Бағалар' },
  { href: '#faq', label: 'Сұрақтар' },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-primary/95 text-primary-foreground backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <a href="#" aria-label="Тұрақ.kz басты бет">
          <Logo />
        </a>

        <nav aria-label="Негізгі мәзір" className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-primary-foreground/75 transition-colors hover:text-accent"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <span className="rounded-md border border-white/20 px-2 py-1 text-xs font-semibold">ҚАЗ</span>
          <a
            href="#booking"
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
          >
            Орын брондау
          </a>
        </div>

        <button
          type="button"
          className="md:hidden"
          aria-label={open ? 'Мәзірді жабу' : 'Мәзірді ашу'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {open && (
        <nav aria-label="Мобильді мәзір" className="border-t border-white/10 px-4 pb-4 md:hidden">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block py-3 text-primary-foreground/85"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#booking"
            onClick={() => setOpen(false)}
            className="mt-2 block rounded-lg bg-accent px-4 py-3 text-center font-semibold text-accent-foreground"
          >
            Орын брондау
          </a>
        </nav>
      )}
    </header>
  )
}
