import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isParkingLotId } from '@/lib/parking-locations'
import { isValidSensorKey } from '@/lib/sensor-auth'

export const dynamic = 'force-dynamic'

// Қашықтық осыдан аз болса, орын бос емес деп саналады (см).
const OCCUPIED_THRESHOLD_CM = 40

export async function POST(request: Request) {
  if (!isValidSensorKey(request.headers.get('x-api-key'))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 })
  }

  const { lot_id: lotId, label, distance_cm: distance } = (body ?? {}) as Record<string, unknown>
  if (
    !isParkingLotId(lotId) ||
    typeof label !== 'string' ||
    !/^[A-C][1-8]$/.test(label) ||
    typeof distance !== 'number' ||
    !Number.isFinite(distance) ||
    distance < 0 ||
    distance > 1000
  ) {
    return NextResponse.json({ error: 'invalid_payload' }, { status: 400 })
  }

  const nextStatus = distance < OCCUPIED_THRESHOLD_CM ? 'occupied' : 'free'
  const supabase = createAdminClient()

  // Сенсор тек 'free' <-> 'occupied' ауыстыра алады.
  // 'reserved' және 'booked' орындарды (брондау/төлем) өзгертпейді.
  const { data, error } = await supabase
    .from('spots')
    .update({ status: nextStatus })
    .eq('lot_id', lotId)
    .eq('label', label)
    .in('status', ['free', 'occupied'])
    .select('label, status')

  if (error) return NextResponse.json({ error: 'database_error' }, { status: 500 })
  if (!data || data.length === 0) {
    return NextResponse.json({ ok: true, changed: false, reason: 'spot_reserved_or_missing' })
  }
  return NextResponse.json({ ok: true, changed: true, spot: data[0] })
}
