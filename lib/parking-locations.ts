export type ParkingLotId = 'station' | 'embankment' | 'airport'

export const parkingDestinations = {
  station: { lat: 43.69693, lng: 51.3088 },
  embankment: { lat: 43.63409, lng: 51.15668 },
  airport: { lat: 43.86, lng: 51.09194 },
} satisfies Record<ParkingLotId, { lat: number; lng: number }>

export function isParkingLotId(value: unknown): value is ParkingLotId {
  return typeof value === 'string' && Object.hasOwn(parkingDestinations, value)
}
