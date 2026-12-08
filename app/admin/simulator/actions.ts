'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { isParkingLotId } from '@/lib/parking-locations'
import { isValidSensorKey } from '@/lib/sensor-auth'

export type SimulatorResult = { ok: true; status: 'free' | 'occupied' } | { ok: false; reason: string }

// Сенсорды симуляциялау: орынды 'free' <-> 'occupied' ауыстырады.
export async function toggleSpot(adminKey: string, lotId: string, label: string): Promise<SimulatorResult> {
  if (!isValidSensorKey(adminKey)) return { ok: false, reason: 'Қате кілт' }
  if (!isParkingLotId(lotId) || !/^[A-C][1-8]$/.test(label)) return { ok: false, reason: 'Қате орын' }

  const supabase = createAdminClient()
  const { data: spot, error } = await supabase
    .from('spots')
    .select('status')
    .eq('lot_id', lotId)
    .eq('label', label)
    .maybeSingle()
  if (error || !spot) return { ok: false, reason: 'Орын табылмады' }
  if (spot.status !== 'free' && spot.status !== 'occupied') {
    return { ok: false, reason: 'Орын брондалған (reserved/booked)' }
  }

  const next = spot.status === 'free' ? 'occupied' : 'free'
  const { error: updateError } = await supabase
    .from('spots')
    .update({ status: next })
    .eq('lot_id', lotId)
    .eq('label', label)
    .in('status', ['free', 'occupied'])
  if (updateError) return { ok: false, reason: 'Дерекқор қатесі' }
  return { ok: true, status: next }
}
