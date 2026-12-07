import 'server-only'

import { createAdminClient } from '@/lib/supabase/admin'
import { isParkingLotId } from '@/lib/parking-locations'
import type { ParkingLotAvailability, ParkingPageData, ParkingSpot, ParkingSpotStatus } from '@/lib/parking-types'

type ParkingLotRow = {
  id: string
  name: string
  price_per_hour: number
}

type ParkingSpotRow = {
  id: string
  lot_id: string
  label: string
  is_ev: boolean
  is_accessible: boolean
  status: ParkingSpotStatus
}

export async function getParkingPageData(): Promise<ParkingPageData> {
  const supabase = createAdminClient()
  const { error: expiryError } = await supabase.rpc('expire_pending_parking_bookings')
  if (expiryError) throw new Error('Unable to refresh expired parking reservations')

  const [lotsResult, spotsResult] = await Promise.all([
    supabase.from('parking_lots').select('id, name, price_per_hour').order('id'),
    supabase.from('spots').select('id, lot_id, label, is_ev, is_accessible, status').order('label'),
  ])

  if (lotsResult.error || spotsResult.error || !lotsResult.data || !spotsResult.data) {
    throw new Error('Unable to load parking availability')
  }

  const spotsByLot = new Map<string, ParkingSpot[]>()
  for (const row of spotsResult.data as ParkingSpotRow[]) {
    const spots = spotsByLot.get(row.lot_id) ?? []
    spots.push({
      id: row.id,
      label: row.label,
      isEv: row.is_ev,
      isAccessible: row.is_accessible,
      status: row.status,
    })
    spotsByLot.set(row.lot_id, spots)
  }

  const lots = (lotsResult.data as ParkingLotRow[])
    .filter((lot): lot is ParkingLotRow & { id: ParkingLotAvailability['id'] } => isParkingLotId(lot.id))
    .map((lot) => ({
      id: lot.id,
      name: lot.name,
      pricePerHour: lot.price_per_hour,
      spots: spotsByLot.get(lot.id) ?? [],
    }))

  if (lots.length !== 3 || lots.some((lot) => lot.spots.length !== 24)) {
    throw new Error('Parking availability data is incomplete')
  }

  const totalFreeSpots = lots.reduce(
    (sum, lot) => sum + lot.spots.filter((spot) => spot.status === 'free').length,
    0,
  )
  const stationFreeSpots = lots
    .find((lot) => lot.id === 'station')!
    .spots.filter((spot) => spot.status === 'free').length

  return { lots, totalFreeSpots, stationFreeSpots }
}
