export type NotificationType = 'confirmed' | 'reminder' | 'expired'

export type ParkingNotification = {
  id: string
  bookingId: string
  type: NotificationType
  message: string
  createdAt: number
  read: boolean
}

export const NOTIFICATION_STORAGE_KEY = 'turaq.notifications.v1'
const NOTIFICATION_DEDUPE_STORAGE_KEY = 'turaq.notification-events.v1'
export const NOTIFICATIONS_CHANGED_EVENT = 'turaq:notifications-changed'
export const BOOKING_HISTORY_CHANGED_EVENT = 'turaq:booking-history-changed'
export const BOOKING_HISTORY_STORAGE_KEY = 'turaq.booking-history.v1'

const notificationMessages: Record<NotificationType, string> = {
  confirmed: 'Брондауыңыз сәтті расталды!',
  reminder: 'Брондау уақытының аяқталуына 15 минут қалды.',
  expired: 'Брондау уақыты аяқталды',
}

const notificationTypes = new Set<NotificationType>(['confirmed', 'reminder', 'expired'])

function isParkingNotification(value: unknown): value is ParkingNotification {
  if (!value || typeof value !== 'object') return false
  const notification = value as Partial<ParkingNotification>
  return (
    typeof notification.id === 'string' &&
    typeof notification.bookingId === 'string' &&
    notificationTypes.has(notification.type as NotificationType) &&
    typeof notification.message === 'string' &&
    Number.isFinite(notification.createdAt) &&
    typeof notification.read === 'boolean'
  )
}

function announceChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED_EVENT))
  }
}

export function getNotifications(): ParkingNotification[] {
  if (typeof window === 'undefined') return []

  try {
    const saved = window.localStorage.getItem(NOTIFICATION_STORAGE_KEY)
    if (!saved) return []
    const parsed: unknown = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed.filter(isParkingNotification) : []
  } catch {
    return []
  }
}

function saveNotifications(notifications: ParkingNotification[]) {
  if (typeof window === 'undefined') return notifications

  try {
    window.localStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify(notifications))
    announceChange()
  } catch {
    // Keep the current UI usable if local browser storage is unavailable.
  }
  return notifications
}

function getProcessedNotificationIds() {
  if (typeof window === 'undefined') return []

  try {
    const saved = window.localStorage.getItem(NOTIFICATION_DEDUPE_STORAGE_KEY)
    const parsed: unknown = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function hasProcessedNotification(id: string) {
  return getNotifications().some((notification) => notification.id === id) || getProcessedNotificationIds().includes(id)
}

export function createBookingNotificationOnce(bookingId: string, type: NotificationType) {
  if (!bookingId || !notificationTypes.has(type) || typeof window === 'undefined') return false

  const notifications = getNotifications()
  const id = `booking:${bookingId}:${type}`
  const processedIds = getProcessedNotificationIds()
  if (notifications.some((notification) => notification.id === id) || processedIds.includes(id)) return false

  try {
    window.localStorage.setItem(NOTIFICATION_DEDUPE_STORAGE_KEY, JSON.stringify([...processedIds, id]))
  } catch {
    // Notification history still uses the main store if the dedupe marker cannot be saved.
  }

  saveNotifications([
    {
      id,
      bookingId,
      type,
      message: notificationMessages[type],
      createdAt: Date.now(),
      read: false,
    },
    ...notifications,
  ])
  return true
}

export function markAllNotificationsRead() {
  const notifications = getNotifications()
  if (!notifications.some((notification) => !notification.read)) return notifications
  return saveNotifications(notifications.map((notification) => ({ ...notification, read: true })))
}

export function markNotificationRead(id: string) {
  const notifications = getNotifications()
  if (!notifications.some((notification) => notification.id === id && !notification.read)) return notifications
  return saveNotifications(notifications.map((notification) => notification.id === id ? { ...notification, read: true } : notification))
}

export function removeNotification(id: string) {
  const notifications = getNotifications()
  if (!notifications.some((notification) => notification.id === id)) return notifications
  return saveNotifications(notifications.filter((notification) => notification.id !== id))
}
