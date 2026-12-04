'use client'

import Link from 'next/link'
import { ArrowLeft, Bell, CheckCheck, Circle, Trash2 } from 'lucide-react'
import { useNotifications } from '@/components/notification-provider'

const dateTime = new Intl.DateTimeFormat('kk-KZ', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

export function NotificationsPage() {
  const { notifications, loaded, markAllRead, markRead, remove } = useNotifications()
  const unreadCount = notifications.filter((notification) => !notification.read).length

  return (
    <main className="min-h-[70vh] py-12 md:py-16">
      <div className="mx-auto max-w-3xl px-4">
        <Link href="/" className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-primary transition-colors hover:text-primary/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Басты бетке қайту
        </Link>

        <header className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              <Bell aria-hidden="true" className="size-4" />
              Тұрақ.kz
            </p>
            <h1 className="mt-2 break-words font-display text-2xl font-bold leading-tight text-balance sm:text-3xl md:text-4xl">Хабарландырулар</h1>
            <p className="mt-3 text-muted-foreground">Брондауларыңыз бен тұрақ уақыты туралы жаңалықтар.</p>
          </div>
          <button
            type="button"
            onClick={markAllRead}
            disabled={!loaded || unreadCount === 0}
            className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-lg border border-primary/20 bg-card px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
          >
            <CheckCheck aria-hidden="true" className="size-4" />
            Барлығын оқылды деп белгілеу
          </button>
        </header>

        {!loaded ? (
          <p className="mt-8 rounded-2xl border bg-card p-8 text-center text-muted-foreground" role="status" aria-live="polite">
            Хабарландырулар жүктелуде…
          </p>
        ) : notifications.length === 0 ? (
          <section className="mt-8 flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-14 text-center" aria-labelledby="notifications-empty">
            <span className="flex size-14 items-center justify-center rounded-full bg-accent/30 text-primary" aria-hidden="true">
              <Bell className="size-7" />
            </span>
            <h2 id="notifications-empty" className="mt-5 font-display text-xl font-semibold">Жаңа хабарландыру жоқ</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">Брондау расталғанда немесе аяқталуға жақындағанда, хабарландырулар осы жерде көрсетіледі.</p>
          </section>
        ) : (
          <ul className="mt-8 flex list-none flex-col gap-3 p-0" aria-label="Хабарландырулар тізімі">
            {notifications.map((notification) => (
              <li key={notification.id}>
                <article className={`rounded-2xl border bg-card p-4 shadow-sm transition-colors sm:p-5 ${notification.read ? '' : 'border-primary/25 bg-primary/[0.035]'}`}>
                  <div className="flex items-start gap-3">
                    <span className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/35 text-primary" aria-hidden="true">
                      {notification.read ? <Bell className="size-4" /> : <Circle className="size-3 fill-current" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold leading-relaxed text-foreground">{notification.message}</p>
                      <time className="mt-1 block text-sm text-muted-foreground" dateTime={new Date(notification.createdAt).toISOString()}>
                        {dateTime.format(notification.createdAt)}
                      </time>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {!notification.read && (
                        <button
                          type="button"
                          onClick={() => markRead(notification.id)}
                          aria-label="Оқылды деп белгілеу"
                          title="Оқылды деп белгілеу"
                          className="flex size-10 items-center justify-center rounded-lg text-primary transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <CheckCheck aria-hidden="true" className="size-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => remove(notification.id)}
                        aria-label="Хабарландыруды өшіру"
                        title="Хабарландыруды өшіру"
                        className="flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Trash2 aria-hidden="true" className="size-4" />
                      </button>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
