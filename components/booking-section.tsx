'use client'

import { useMemo, useRef, useState } from 'react'
import { Accessibility, LoaderCircle, Navigation, Zap } from 'lucide-react'
import { createParkingCheckoutSession } from '@/app/actions/checkout'
import { savePendingCancellation } from '@/lib/booking-history'
import { cn } from '@/lib/utils'
import { useLang } from '@/lib/i18n'
import type { ParkingLotId } from '@/lib/parking-locations'

type LotId = ParkingLotId
type Lot = { id: LotId; pricePerHour: number; occupied: string[] }

const lots: Lot[] = [
  { id: 'station', pricePerHour: 250, occupied: ['A2', 'A5', 'B1', 'B4', 'B7', 'C3', 'C6'] },
  { id: 'embankment', pricePerHour: 200, occupied: ['A1', 'A3', 'A8', 'B2', 'B5', 'C1', 'C4', 'C7'] },
  { id: 'airport', pricePerHour: 300, occupied: ['A4', 'B3', 'B6', 'C2', 'C8'] },
]

const rows = ['A', 'B', 'C']
const cols = [1, 2, 3, 4, 5, 6, 7, 8]
const evSpots = ['A8', 'B8']
const accessibleSpots = ['A1', 'B1']
const durations = [1, 2, 3, 5, 8, 24]

export function BookingSection() {
  const { t, lang } = useLang()
  const b = t.booking
  const [lotId, setLotId] = useState<LotId>(lots[0].id)
  const [spot, setSpot] = useState<string | null>(null)
  const [hours, setHours] = useState(2)
  const [plate, setPlate] = useState('')
  const [pending, setPending] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const attemptIdRef = useRef<string | null>(null)

  const lot = lots.find((l) => l.id === lotId)!
  const total = useMemo(() => {
    const base = lot.pricePerHour * hours
    return hours >= 24 ? Math.round(base * 0.6) : base
  }, [lot, hours])

  const freeCount = rows.length * cols.length - lot.occupied.length
  const plateValid = /^[0-9]{3}\s?[A-ZА-Я]{2,3}\s?[0-9]{2}$/i.test(plate.trim())
  const durationLabel = (d: number) => (d === 24 ? b.day : `${d} ${b.hours}`)

  function selectLot(nextLotId: LotId) {
    setLotId(nextLotId)
    setSpot(null)
    setPaymentError('')
  }

  function handleLotTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, currentLotId: LotId) {
    const currentIndex = lots.findIndex((item) => item.id === currentLotId)
    let nextIndex: number

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (currentIndex + 1) % lots.length
        break
      case 'ArrowLeft':
        nextIndex = (currentIndex - 1 + lots.length) % lots.length
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = lots.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    const nextLotId = lots[nextIndex].id
    selectLot(nextLotId)
    document.getElementById(`parking-lot-tab-${nextLotId}`)?.focus()
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!spot || !plateValid || pending) return
    setPending(true)
    setPaymentError('')
    attemptIdRef.current ??= crypto.randomUUID()

    try {
      const checkout = await createParkingCheckoutSession({
        lotId,
        spot,
        hours,
        plate: plate.trim(),
        lang,
        attemptId: attemptIdRef.current,
      })
      if (!savePendingCancellation(checkout.sessionId, checkout.cancelToken)) {
        throw new Error('Unable to safely store the booking cancellation capability')
      }
      window.location.assign(checkout.url)
    } catch {
      setPaymentError(b.paymentError)
      setPending(false)
    }
  }

  return (
    <section id="booking" className="scroll-mt-16 py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{b.eyebrow}</p>
          <h2 className="mt-2 text-balance font-display text-2xl font-bold md:text-4xl">{b.title}</h2>
          <p className="mt-3 text-muted-foreground">{b.text}</p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
          <div className="min-w-0 rounded-2xl border bg-card p-5 md:p-6">
            <div role="tablist" aria-label={b.chooseLot} className="flex flex-wrap gap-2">
              {lots.map((l) => (
                <button
                  key={l.id}
                  id={`parking-lot-tab-${l.id}`}
                  role="tab"
                  type="button"
                  aria-controls="parking-lot-panel"
                  aria-selected={l.id === lotId}
                  tabIndex={l.id === lotId ? 0 : -1}
                  onKeyDown={(event) => handleLotTabKeyDown(event, l.id)}
                  onClick={() => selectLot(l.id)}
                  className={cn(
                    'rounded-lg border px-4 py-2 text-left text-sm transition-colors',
                    l.id === lotId ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted',
                  )}
                >
                  <span className="block font-semibold">{b.lots[l.id]}</span>
                  <span className="text-xs opacity-70">
                    {b.city} · {l.pricePerHour} {b.perHour}
                  </span>
                </button>
              ))}
            </div>
            <div
              id="parking-lot-panel"
              role="tabpanel"
              aria-labelledby={`parking-lot-tab-${lotId}`}
            >
            <a
              href={`/gps-navigation?lotId=${lotId}`}
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Navigation className="size-4" aria-hidden="true" />
              {t.gps.navigateFromBooking}
            </a>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <Legend className="bg-success/15 border-success/40" label={b.legendFree} />
              <Legend className="bg-muted border-border" label={b.legendTaken} />
              <Legend className="bg-accent border-accent" label={b.legendSelected} />
              <span className="flex items-center gap-1"><Zap className="size-3.5" aria-hidden="true" /> {b.ev}</span>
              <span className="flex items-center gap-1"><Accessibility className="size-3.5" aria-hidden="true" /> {b.accessible}</span>
              <span className="ml-auto font-semibold text-success">{freeCount} {b.freeSpots}</span>
            </div>

            <div className="mt-5 overflow-x-auto rounded-xl bg-primary p-4">
              <div className="min-w-[520px] space-y-3">
                {rows.map((row) => (
                  <div key={row} className="flex items-center gap-2">
                    <span className="w-5 font-display text-sm font-bold text-primary-foreground/60">{row}</span>
                    <div className="grid flex-1 grid-cols-8 gap-2">
                      {cols.map((c) => {
                        const id = `${row}${c}`
                        const taken = lot.occupied.includes(id)
                        const selected = spot === id
                        return (
                          <button
                            key={id}
                            type="button"
                            disabled={taken}
                            aria-pressed={selected}
                            aria-label={b.spotLabel(id, taken)}
                            onClick={() => {
                              setSpot(id)
                              setPaymentError('')
                            }}
                            className={cn(
                              'flex h-14 flex-col items-center justify-center rounded-md border-2 border-dashed text-xs font-semibold transition-all',
                              taken && 'cursor-not-allowed border-white/10 bg-white/5 text-primary-foreground/30',
                              !taken && !selected && 'border-success/60 bg-success/15 text-primary-foreground hover:bg-success/30',
                              selected && 'scale-105 border-accent bg-accent text-accent-foreground',
                            )}
                          >
                            {id}
                            {evSpots.includes(id) && <Zap className="size-3" aria-hidden="true" />}
                            {accessibleSpots.includes(id) && <Accessibility className="size-3" aria-hidden="true" />}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
                <p className="pt-1 text-center text-[10px] uppercase tracking-[0.3em] text-primary-foreground/40">{b.entrance}</p>
              </div>
            </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex min-w-0 flex-col rounded-2xl border bg-card p-5 md:p-6">
            <h3 className="font-display text-lg font-semibold">{b.form}</h3>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">{b.lot}</dt><dd className="font-medium">{b.lots[lot.id]}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">{b.spot}</dt><dd className="font-medium">{spot ?? b.notSelected}</dd></div>
            </dl>

            <fieldset className="mt-5">
              <legend className="text-sm font-medium">{b.duration}</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {durations.map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={hours === d}
                    onClick={() => setHours(d)}
                    className={cn(
                      'rounded-lg border py-2 text-sm transition-colors',
                      hours === d ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted',
                    )}
                  >
                    {durationLabel(d)}
                  </button>
                ))}
              </div>
            </fieldset>

            <label htmlFor="plate" className="mt-5 text-sm font-medium">{b.plate}</label>
            <input
              id="plate"
              value={plate}
              onChange={(e) => setPlate(e.target.value.toUpperCase())}
              placeholder="123 ABC 02"
              autoComplete="off"
              aria-invalid={plate.length > 0 && !plateValid}
              className="mt-2 rounded-lg border bg-background px-3 py-2.5 font-mono tracking-wider outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
            />
            {plate.length > 0 && !plateValid && <p className="mt-1 text-xs text-destructive">{b.format}</p>}

            <div className="mt-6 flex items-end justify-between border-t pt-4">
              <span className="text-sm text-muted-foreground">
                {b.total}
                {hours >= 24 && <span className="ml-1 rounded bg-success/15 px-1.5 py-0.5 text-xs text-success">-40%</span>}
              </span>
              <span className="font-display text-2xl font-bold">{total.toLocaleString('ru-RU')} ₸</span>
            </div>

            <button
              type="submit"
              disabled={!spot || !plateValid || pending}
              aria-busy={pending}
              className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-accent py-3 font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
              {pending ? b.processing : b.pay}
            </button>
            <p className="mt-2 text-center text-xs text-muted-foreground">{b.cancel}</p>

            {paymentError && <p role="alert" className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{paymentError}</p>}
          </form>
        </div>
      </div>
    </section>
  )
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn('size-3.5 rounded border', className)} aria-hidden="true" />
      {label}
    </span>
  )
}
