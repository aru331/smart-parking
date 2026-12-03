'use client'

import { useEffect } from 'react'
import { recordConfirmedBooking, type ParkingBooking } from '@/lib/booking-history'

export function BookingHistoryRecorder({ booking }: { booking: ParkingBooking }) {
  useEffect(() => {
    recordConfirmedBooking(booking)
  }, [booking])

  return null
}
