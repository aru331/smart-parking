import type { ParkingLotId } from '@/lib/parking-locations'

export type ParkingSpotStatus = 'free' | 'occupied' | 'reserved' | 'booked'

export type ParkingSpot = {
  id: string
  label: string
  isEv: boolean
  isAccessible: boolean
  status: ParkingSpotStatus
}

export type ParkingLotAvailability = {
  id: ParkingLotId
  name: string
  pricePerHour: number
  spots: ParkingSpot[]
}

export type ParkingPageData = {
  lots: ParkingLotAvailability[]
  totalFreeSpots: number
  stationFreeSpots: number
}
