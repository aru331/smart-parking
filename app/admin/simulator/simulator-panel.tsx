'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toggleSpot } from './actions'
import type { ParkingLotAvailability } from '@/lib/parking-types'

const statusStyle: Record<string, string> = {
  free: 'border-green-600 bg-green-50 text-green-800',
  occupied: 'border-red-500 bg-red-50 text-red-800',
  reserved: 'border-amber-500 bg-amber-50 text-amber-800',
  booked: 'border-blue-500 bg-blue-50 text-blue-800',
}

export function SimulatorPanel({ lots }: { lots: ParkingLotAvailability[] }) {
  const router = useRouter()
  const [key, setKey] = useState('')
  const [message, setMessage] = useState('')
  const [pending, startTransition] = useTransition()

  function onToggle(lotId: string, label: string) {
    setMessage('')
    startTransition(async () => {
      const result = await toggleSpot(key, lotId, label)
      setMessage(result.ok ? `${lotId} ${label} → ${result.status}` : result.reason)
      router.refresh()
    })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-6">
      <header>
        <h1 className="text-2xl font-bold">Сенсор симуляторы (демо)</h1>
        <p className="mt-2 text-sm text-gray-600">
          Нақты ESP32 сенсорының орнына орынды қолмен «бос / бос емес» етеді. Басты бетте сан 5 секундта жаңарады.
        </p>
        <label className="mt-4 block text-sm font-medium">
          Админ кілті (SENSOR_API_KEY)
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            className="mt-1 w-full max-w-sm rounded border px-3 py-2"
            autoComplete="off"
          />
        </label>
        <p className="mt-3 min-h-6 text-sm font-medium" aria-live="polite">
          {pending ? '...' : message}
        </p>
      </header>

      {lots.map((lot) => (
        <section key={lot.id}>
          <h2 className="mb-3 font-semibold">
            {lot.name} · бос: {lot.spots.filter((s) => s.status === 'free').length}/{lot.spots.length}
          </h2>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {lot.spots.map((spot) => (
              <button
                key={spot.id}
                type="button"
                disabled={pending || !key || (spot.status !== 'free' && spot.status !== 'occupied')}
                onClick={() => onToggle(lot.id, spot.label)}
                className={`rounded border px-2 py-3 text-sm font-semibold disabled:opacity-50 ${statusStyle[spot.status] ?? ''}`}
                title={spot.status}
              >
                {spot.label}
                <span className="block text-[10px] font-normal">{spot.status}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
