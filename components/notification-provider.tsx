'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  BOOKING_HISTORY_CHANGED_EVENT,
  BOOKING_HISTORY_STORAGE_KEY,
  NOTIFICATION_STORAGE_KEY,
  NOTIFICATIONS_CHANGED_EVENT,
  createBookingNotificationOnce,
  getNotifications,
  hasProcessedNotification,
  markAllNotificationsRead,
  markNotificationRead,
  removeNotification as removeStoredNotification,
  type ParkingNotification,
} from '@/lib/notifications'
import { getBookingHistory } from '@/lib/booking-history'

const REMINDER_LEAD_TIME_MS = 15 * 60 * 1000
const MAX_TIMEOUT_MS = 2_147_000_000

type NotificationContextValue = {
  notifications: ParkingNotification[]
  loaded: boolean
  markAllRead: () => void
  markRead: (id: string) => void
  remove: (id: string) => void
}

const NotificationContext = createContext<NotificationContextValue | null>(null)

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<ParkingNotification[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const scheduledTimers = new Map<string, number>()

    const refreshNotifications = () => {
      setNotifications(getNotifications())
      setLoaded(true)
    }

    const scheduleBookingNotifications = () => {
      for (const booking of getBookingHistory()) {
        if (booking.status === 'cancelled') continue

        const endsAt = booking.startAt + booking.hours * 60 * 60 * 1000
        if (!Number.isFinite(endsAt) || endsAt <= 0) continue

        const schedule = (type: 'reminder' | 'expired', triggerAt: number) => {
          const id = `booking:${booking.id}:${type}`
          if (scheduledTimers.has(id) || hasProcessedNotification(id)) return

          const scheduleTimeout = () => {
            const delay = Math.max(0, triggerAt - Date.now())
            const timer = window.setTimeout(() => {
              if (Date.now() < triggerAt) {
                scheduleTimeout()
                return
              }
              scheduledTimers.delete(id)
              const currentBooking = getBookingHistory().find((saved) => saved.id === booking.id)
              if (currentBooking && currentBooking.status !== 'cancelled') {
                createBookingNotificationOnce(currentBooking.id, type)
              }
            }, Math.min(delay, MAX_TIMEOUT_MS))
            scheduledTimers.set(id, timer)
          }

          scheduleTimeout()
        }

        schedule('reminder', endsAt - REMINDER_LEAD_TIME_MS)
        schedule('expired', endsAt)
      }
    }

    const syncBookings = () => {
      scheduleBookingNotifications()
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key === NOTIFICATION_STORAGE_KEY) refreshNotifications()
      if (event.key === BOOKING_HISTORY_STORAGE_KEY) syncBookings()
    }
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') syncBookings()
    }

    refreshNotifications()
    syncBookings()
    window.addEventListener('storage', onStorage)
    window.addEventListener(BOOKING_HISTORY_CHANGED_EVENT, syncBookings)
    window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, refreshNotifications)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      for (const timer of scheduledTimers.values()) window.clearTimeout(timer)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener(BOOKING_HISTORY_CHANGED_EVENT, syncBookings)
      window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, refreshNotifications)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  const value = useMemo<NotificationContextValue>(() => ({
    notifications,
    loaded,
    markAllRead: () => setNotifications(markAllNotificationsRead()),
    markRead: (id) => setNotifications(markNotificationRead(id)),
    remove: (id) => setNotifications(removeStoredNotification(id)),
  }), [notifications, loaded])

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (!context) throw new Error('useNotifications must be used within NotificationProvider')
  return context
}
