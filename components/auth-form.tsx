'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { loginUser, registerUser } from '@/lib/auth'

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter()
  const isRegister = mode === 'register'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setPending(true)
    const result = isRegister ? registerUser(name, email, password) : loginUser(email, password)
    if (!result.ok) {
      setError(result.error)
      setPending(false)
      return
    }
    router.push(result.user.role === 'admin' ? '/admin' : '/')
    router.refresh()
  }

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background px-4 py-12">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-border bg-card shadow-xl lg:grid-cols-[0.9fr_1.1fr]">
        <div className="hidden bg-primary p-10 text-primary-foreground lg:block">
          <div className="flex h-full flex-col justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Smart Parking</p>
              <h1 className="mt-10 font-display text-4xl font-bold leading-tight">Қаладағы орынды алдын ала таңдаңыз.</h1>
              <p className="mt-5 leading-relaxed text-primary-foreground/70">Брондауларыңызды сақтаңыз, QR-код алыңыз және паркингтегі бос орындарды бақылаңыз.</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-sm text-primary-foreground/75">Тіркелу тегін. Бір аккаунт барлық құрылғыда жұмыс істейді.</div>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <div className="mb-8">
            <p className="text-sm font-semibold text-primary">Smart Parking аккаунты</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-foreground">{isRegister ? 'Аккаунт жасау' : 'Қош келдіңіз'}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{isRegister ? 'Жеке кабинетке кіру үшін тіркеліңіз.' : 'Жалғастыру үшін аккаунтыңызға кіріңіз.'}</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {isRegister && <label className="block text-sm font-medium">Аты-жөні<div className="relative mt-1"><UserRound className="absolute left-3 top-3.5 size-4 text-muted-foreground" /><input value={name} onChange={(event) => setName(event.target.value)} className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-accent/40" placeholder="Аружан Төреғали" /></div></label>}
            <label className="block text-sm font-medium">Email<div className="relative mt-1"><Mail className="absolute left-3 top-3.5 size-4 text-muted-foreground" /><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-accent/40" placeholder="you@example.com" /></div></label>
            <label className="block text-sm font-medium">Құпиясөз<div className="relative mt-1"><LockKeyhole className="absolute left-3 top-3.5 size-4 text-muted-foreground" /><input required type="password" minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-accent/40" placeholder="Кемінде 6 таңба" /></div></label>
            {error && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
            <button disabled={pending} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60" type="submit">{pending ? 'Күтіңіз...' : isRegister ? 'Тіркелу' : 'Кіру'}<ArrowRight className="size-4" /></button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">{isRegister ? 'Аккаунтыңыз бар ма?' : 'Аккаунтыңыз жоқ па?'} <a className="font-semibold text-primary hover:underline" href={isRegister ? '/login' : '/register'}>{isRegister ? 'Кіру' : 'Тіркелу'}</a></p>
          <p className="mt-5 text-center text-xs text-muted-foreground">Демо админ аккаунты: admin@smartparking.kz</p>
        </div>
      </div>
    </main>
  )
}
