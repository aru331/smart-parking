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
  cancelToken?: string
}

export const STORAGE_KEY = 'turaq.booking-history.v1'
const PENDING_CANCELLATIONS_KEY = 'turaq.booking-cancellation-capabilities.v1'
const CANCEL_TOKEN_PATTERN = /^[a-f0-9]{64}$/i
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
    statuses.has(booking.status as BookingStatus) &&
    (booking.cancelToken === undefined || (typeof booking.cancelToken === 'string' && CANCEL_TOKEN_PATTERN.test(booking.cancelToken)))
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

export function savePendingCancellation(sessionId: string, cancelToken: string) {
  if (typeof window === 'undefined' || !/^cs_(test_|live_)[A-Za-z0-9]+$/.test(sessionId) || !CANCEL_TOKEN_PATTERN.test(cancelToken)) return false

  try {
    const saved = window.localStorage.getItem(PENDING_CANCELLATIONS_KEY)
    const parsed: unknown = saved ? JSON.parse(saved) : {}
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false
    const pending = parsed as Record<string, unknown>
    pending[sessionId] = cancelToken
    window.localStorage.setItem(PENDING_CANCELLATIONS_KEY, JSON.stringify(pending))
    return true
  } catch {
    return false
  }
}

function getPendingCancellation(sessionId: string) {
  if (typeof window === 'undefined') return null

  try {
    const saved = window.localStorage.getItem(PENDING_CANCELLATIONS_KEY)
    if (!saved) return null
    const pending: unknown = JSON.parse(saved)
    if (!pending || typeof pending !== 'object') return null
    const token = (pending as Record<string, unknown>)[sessionId]
    return typeof token === 'string' && CANCEL_TOKEN_PATTERN.test(token) ? token : null
  } catch {
    return null
  }
}

function removePendingCancellation(sessionId: string) {
  if (typeof window === 'undefined') return

  try {
    const saved = window.localStorage.getItem(PENDING_CANCELLATIONS_KEY)
    if (!saved) return
    const pending: unknown = JSON.parse(saved)
    if (!pending || typeof pending !== 'object') return
    delete (pending as Record<string, unknown>)[sessionId]
    window.localStorage.setItem(PENDING_CANCELLATIONS_KEY, JSON.stringify(pending))
  } catch {
    // Storage can be unavailable when the browser blocks local data.
  }
}

export function recordConfirmedBooking(booking: ParkingBooking) {
  if (typeof window === 'undefined') return false

  const cancelToken = booking.cancelToken ?? getPendingCancellation(booking.id) ?? undefined
  const confirmedBooking = { ...booking, ...(cancelToken ? { cancelToken } : {}) }
  if (!isParkingBooking(confirmedBooking)) return false

  try {
    const history = getBookingHistory()
    const existing = history.find((saved) => saved.id === booking.id)
    const savedBooking = existing
      ? { ...existing, cancelToken: existing.cancelToken ?? cancelToken }
      : confirmedBooking
    const updatedHistory = existing
      ? history.map((saved) => saved.id === booking.id ? savedBooking : saved)
      : [savedBooking, ...history]

    if (!existing || savedBooking.cancelToken !== existing.cancelToken) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory))
    }
    window.dispatchEvent(new Event('turaq:booking-history-changed'))
    removePendingCancellation(booking.id)
    return true
  } catch {
    // Storage can be unavailable when the browser blocks local data.
    return false
  }
}

export function markBookingCancelled(sessionId: string) {
  if (typeof window === 'undefined') return false

  try {
    const history = getBookingHistory()
    if (!history.some((booking) => booking.id === sessionId)) return false
    const updatedHistory = history.map((booking) => booking.id === sessionId ? { ...booking, status: 'cancelled' as const } : booking)
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory))
    window.dispatchEvent(new Event('turaq:booking-history-changed'))
    return true
  } catch {
    return false
  }
}
