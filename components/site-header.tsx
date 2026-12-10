'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Bell, Menu, X } from 'lucide-react'
import { Logo } from '@/components/logo'
import { languages, useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { useNotifications } from '@/components/notification-provider'

const hrefs = ['#booking', '#advantages', '/booking-history', '/my-qr-code', '/gps-navigation', '#compare', '#pricing', '#faq']

function LanguageSwitcher() {
  const { lang, setLang, t } = useLang()
  return (
    <div role="group" aria-label={t.nav.language} className="flex rounded-md border border-white/20 p-0.5">
      {languages.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          aria-label={l.name}
          aria-pressed={lang === l.code}
          onClick={() => setLang(l.code)}
          className={cn(
            'rounded px-1 py-1 text-xs font-semibold transition-colors sm:px-2',
            lang === l.code ? 'bg-accent text-accent-foreground' : 'text-primary-foreground/75 hover:text-primary-foreground',
          )}
        >
          {l.label}
        </button>
      ))}
    </div>
  )
}

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    if (!open) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open])
  const { t } = useLang()
  const { notifications } = useNotifications()
  const unreadCount = notifications.filter((notification) => !notification.read).length
  const links = hrefs.map((href, i) => ({
    href: href.startsWith('/') || pathname === '/' ? href : `/${href}`,
    label: t.nav.links[i],
  }))
  const bookingHref = pathname === '/' ? '#booking' : '/#booking'

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-primary/95 text-primary-foreground backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-4 2xl:max-w-none">
        <a href="/" aria-label={t.nav.home}>
          <Logo />
        </a>

        <nav aria-label={t.nav.main} className="hidden items-center gap-2 2xl:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-sm text-primary-foreground/75 transition-colors hover:text-accent"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-3">
          <a
            href="/notifications"
            aria-label={unreadCount > 0 ? `Хабарландырулар, ${unreadCount} оқылмаған` : 'Хабарландырулар'}
            className="relative hidden size-10 items-center justify-center rounded-lg text-primary-foreground transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:inline-flex"
          >
            <Bell aria-hidden="true" className="size-5" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-bold leading-5 text-accent-foreground" aria-hidden="true">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </a>
          <a
            href="/login"
            className="hidden whitespace-nowrap rounded-lg border border-white/20 px-3 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-white/10 sm:inline-flex"
          >
            Кіру
          </a>
          <LanguageSwitcher />
          <a
            href={bookingHref}
            className="hidden whitespace-nowrap rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 2xl:block"
          >
            {t.nav.book}
          </a>
          <button
            type="button"
            className="2xl:hidden"
            aria-label={open ? t.nav.close : t.nav.open}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label={t.nav.mobile} className="border-t border-white/10 px-4 pb-4 2xl:hidden">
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
            href="/notifications"
            onClick={() => setOpen(false)}
            className="block py-3 text-primary-foreground/85"
          >
            {t.nav.notifications}
          </a>
          <a href="/login" onClick={() => setOpen(false)} className="block py-3 text-primary-foreground/85">
            Кіру / тіркелу
          </a>
          <a
            href={bookingHref}
            onClick={() => setOpen(false)}
            className="mt-2 block rounded-lg bg-accent px-4 py-3 text-center font-semibold text-accent-foreground"
          >
            {t.nav.book}
          </a>
        </nav>
      )}
    </header>
  )
}
