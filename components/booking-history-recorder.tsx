'use client'

import { useEffect } from 'react'
import { recordConfirmedBooking, type ParkingBooking } from '@/lib/booking-history'
import { createBookingNotificationOnce } from '@/lib/notifications'

export function BookingHistoryRecorder({ booking }: { booking: ParkingBooking }) {
  useEffect(() => {
    if (recordConfirmedBooking(booking)) {
      createBookingNotificationOnce(booking.id, 'confirmed')
    }
  }, [booking])

  return null
}
