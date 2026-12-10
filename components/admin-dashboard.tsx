'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Activity, CarFront, LogOut, MapPinned, ShieldCheck } from 'lucide-react'
import { logoutUser, getCurrentUser, type AppUser } from '@/lib/auth'
import type { ParkingLotAvailability } from '@/lib/parking-types'

export function AdminDashboard({ lots }: { lots: ParkingLotAvailability[] }) {
  const router = useRouter()
  const [user, setUser] = useState<AppUser | null>(null)

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser || currentUser.role !== 'admin') {
      router.replace('/login')
      return
    }
    setUser(currentUser)
  }, [router])

  const spots = lots.flatMap((lot) => lot.spots)
  const free = spots.filter((spot) => spot.status === 'free').length
  const occupied = spots.filter((spot) => spot.status === 'occupied').length
  const reserved = spots.filter((spot) => spot.status === 'reserved' || spot.status === 'booked').length

  function logout() {
    logoutUser()
    router.push('/login')
  }

  if (!user) return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Панель жүктелуде...</div>

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
          <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Smart Parking / Admin</p><h1 className="mt-2 font-display text-3xl font-bold">Басқару панелі</h1><p className="mt-2 text-sm text-muted-foreground">Жүйе күйін және тұрақтағы орындарды бақылаңыз.</p></div>
          <div className="flex items-center gap-3"><span className="rounded-full bg-success/15 px-3 py-2 text-sm font-medium text-success">{user.email}</span><button onClick={logout} className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:bg-muted"><LogOut className="size-4" /> Шығу</button></div>
        </header>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric icon={<CarFront />} label="Барлық орын" value={spots.length} detail="Жүйедегі орын саны" />
          <Metric icon={<Activity />} label="Бос орындар" value={free} detail="Қазір қолжетімді" tone="success" />
          <Metric icon={<MapPinned />} label="Бос емес" value={occupied} detail="Сенсор бойынша" tone="danger" />
          <Metric icon={<ShieldCheck />} label="Брондалған" value={reserved} detail="Резервтегі орындар" tone="accent" />
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="text-lg font-bold">Паркингтер мониторингі</h2><p className="mt-1 text-sm text-muted-foreground">Әр лоттағы орындардың ағымдағы күйі.</p></div><a href="/admin/simulator" className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">Симуляторды ашу</a></div><div className="mt-6 space-y-4">{lots.map((lot) => { const available = lot.spots.filter((spot) => spot.status === 'free').length; return <div key={lot.id} className="rounded-xl border border-border p-4"><div className="flex items-center justify-between gap-3"><div><h3 className="font-semibold">{lot.name}</h3><p className="text-sm text-muted-foreground">{lot.spots.length} орын</p></div><span className="rounded-full bg-success/15 px-3 py-1 text-sm font-semibold text-success">{available} бос</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-success transition-all" style={{ width: `${lot.spots.length ? (available / lot.spots.length) * 100 : 0}%` }} /></div></div> })}</div></div>
          <div className="rounded-2xl bg-primary p-6 text-primary-foreground"><h2 className="text-lg font-bold">Жылдам әрекеттер</h2><div className="mt-5 space-y-3"><a href="/admin/simulator" className="block rounded-xl border border-white/15 bg-white/10 p-4 transition hover:bg-white/15"><p className="font-semibold">Сенсор симуляторы</p><p className="mt-1 text-sm text-primary-foreground/65">Орын күйін қолмен өзгерту</p></a><a href="/" className="block rounded-xl border border-white/15 bg-white/10 p-4 transition hover:bg-white/15"><p className="font-semibold">Сайтты көру</p><p className="mt-1 text-sm text-primary-foreground/65">Клиенттік көрініске өту</p></a></div></div>
        </section>
      </div>
    </main>
  )
}

function Metric({ icon, label, value, detail, tone = 'primary' }: { icon: React.ReactNode; label: string; value: number; detail: string; tone?: 'primary' | 'success' | 'danger' | 'accent' }) {
  const colors = { primary: 'bg-primary/10 text-primary', success: 'bg-success/15 text-success', danger: 'bg-destructive/10 text-destructive', accent: 'bg-accent/30 text-accent-foreground' }
  return <div className="rounded-2xl border border-border bg-card p-5 shadow-sm"><div className={`mb-5 flex size-10 items-center justify-center rounded-xl ${colors[tone]}`}>{icon}</div><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 font-display text-3xl font-bold">{value}</p><p className="mt-1 text-xs text-muted-foreground">{detail}</p></div>
}
