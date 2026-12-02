export type ParkingLotId = 'station' | 'embankment' | 'airport'
export type BookingStatus = 'active' | 'completed' | 'cancelled'

export type ParkingBooking = {
  id: string
  lotId: ParkingLotId
  spot: string
  plate: string
  startAt: number
  hours: number
  amountKzt: number
  status: BookingStatus
}

const STORAGE_KEY = 'turaq.booking-history.v1'
const lotIds = new Set<ParkingLotId>(['station', 'embankment', 'airport'])
const statuses = new Set<BookingStatus>(['active', 'completed', 'cancelled'])

function isParkingBooking(value: unknown): value is ParkingBooking {
  if (!value || typeof value !== 'object') return false
  const booking = value as Partial<ParkingBooking>
  return (
    typeof booking.id === 'string' &&
    booking.id.length > 0 &&
    lotIds.has(booking.lotId as ParkingLotId) &&
    typeof booking.spot === 'string' &&
    typeof booking.plate === 'string' &&
    Number.isFinite(booking.startAt) &&
    Number.isFinite(booking.hours) &&
    Number.isFinite(booking.amountKzt) &&
    statuses.has(booking.status as BookingStatus)
  )
}

export function getBookingHistory(): ParkingBooking[] {
  if (typeof window === 'undefined') return []

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (!saved) return []

    const parsed: unknown = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed.filter(isParkingBooking) : []
  } catch {
    return []
  }
}

export function recordConfirmedBooking(booking: ParkingBooking) {
  if (typeof window === 'undefined' || !isParkingBooking(booking)) return

  try {
    const history = getBookingHistory()
    if (history.some((saved) => saved.id === booking.id)) return
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([booking, ...history]))
  } catch {
    // Storage can be unavailable when the browser blocks local data.
  }
}
