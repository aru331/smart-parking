'use server'

import { timingSafeEqual } from 'node:crypto'
import { headers } from 'next/headers'
import { getStripe } from '@/lib/stripe'
import { createAdminClient } from '@/lib/supabase/admin'

const CANCELLATION_WINDOW_MS = 15 * 60 * 1000
const SESSION_ID_PATTERN = /^cs_(test_|live_)[A-Za-z0-9]+$/
const TOKEN_PATTERN = /^[a-f0-9]{64}$/i

export type CancelBookingResult =
  | { ok: true; refundStatus: 'succeeded' | 'pending' }
  | { ok: false; reason: 'invalid' | 'expired' | 'unpaid' | 'refund-failed' }

function hasValidOrigin(origin: string | null, host: string | null, protocol: string | null) {
  if (!origin || !host) return false
  const expectedProtocol = protocol ?? (host.includes('localhost') ? 'http' : 'https')
  if (expectedProtocol !== 'http' && expectedProtocol !== 'https') return false

  try {
    return new URL(origin).origin === `${expectedProtocol}://${host}`
  } catch {
    return false
  }
}

function matchesToken(provided: string, expected: string | null | undefined) {
  if (!TOKEN_PATTERN.test(provided) || !expected || !TOKEN_PATTERN.test(expected)) return false
  return timingSafeEqual(Buffer.from(provided, 'hex'), Buffer.from(expected, 'hex'))
}

async function markBookingCancelled(sessionId: string) {
  const supabase = createAdminClient()
  const { data: booking, error: findError } = await supabase
    .from('bookings')
    .select('id, spot_id')
    .eq('stripe_session_id', sessionId)
    .maybeSingle()
  if (findError) throw findError
  if (!booking) return

  const { error: updateError } = await supabase
    .from('bookings')
    .update({ status: 'cancelled' })
    .eq('id', booking.id)
    .in('status', ['pending', 'paid'])
  if (updateError) throw updateError

  const { data: activeBookings, error: activeError } = await supabase
    .from('bookings')
    .select('id')
    .eq('spot_id', booking.spot_id)
    .in('status', ['pending', 'paid'])
  if (activeError) throw activeError
  if (activeBookings.length > 0) return

  const { error: spotError } = await supabase
    .from('spots')
    .update({ status: 'free', updated_at: new Date().toISOString() })
    .eq('id', booking.spot_id)
  if (spotError) throw spotError
}

export async function cancelParkingBooking(sessionId: string, cancelToken: string): Promise<CancelBookingResult> {
  if (typeof sessionId !== 'string' || !SESSION_ID_PATTERN.test(sessionId)) return { ok: false, reason: 'invalid' }
  if (typeof cancelToken !== 'string' || !TOKEN_PATTERN.test(cancelToken)) return { ok: false, reason: 'invalid' }

  const requestHeaders = await headers()
  const host = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host')
  const protocol = requestHeaders.get('x-forwarded-proto')?.split(',')[0]?.trim() ?? null
  if (!hasValidOrigin(requestHeaders.get('origin'), host, protocol)) return { ok: false, reason: 'invalid' }

  try {
    const stripe = getStripe()
    const session = await stripe.checkout.sessions.retrieve(sessionId)
    if (!matchesToken(cancelToken, session.metadata?.cancelToken)) return { ok: false, reason: 'invalid' }
    if (session.status !== 'complete' || session.payment_status !== 'paid') return { ok: false, reason: 'unpaid' }
    if (Date.now() > (session.created * 1000) + CANCELLATION_WINDOW_MS) return { ok: false, reason: 'expired' }

    const paymentIntentId = typeof session.payment_intent === 'string'
      ? session.payment_intent
      : session.payment_intent?.id
    if (!paymentIntentId) return { ok: false, reason: 'unpaid' }

    const [charges, existingRefunds] = await Promise.all([
      stripe.charges.list({ payment_intent: paymentIntentId, limit: 1 }),
      stripe.refunds.list({ payment_intent: paymentIntentId, limit: 100 }),
    ])
    const charge = charges.data[0]
    if (!charge || !charge.paid || !charge.captured) return { ok: false, reason: 'unpaid' }

    const acceptedRefunds = existingRefunds.data.filter((refund) => refund.status === 'succeeded' || refund.status === 'pending')
    const refundedAmount = acceptedRefunds.reduce((sum, refund) => sum + refund.amount, 0)
    if (refundedAmount >= charge.amount) {
      await markBookingCancelled(sessionId)
      return {
        ok: true,
        refundStatus: acceptedRefunds.some((refund) => refund.status === 'pending') ? 'pending' : 'succeeded',
      }
    }

    const refund = await stripe.refunds.create(
      {
        payment_intent: paymentIntentId,
        amount: charge.amount - refundedAmount,
        reason: 'requested_by_customer',
      },
      { idempotencyKey: `parking-cancel-${session.id}` },
    )

    if (refund.status === 'succeeded' || refund.status === 'pending') {
      await markBookingCancelled(sessionId)
      return { ok: true, refundStatus: refund.status }
    }

    return { ok: false, reason: 'refund-failed' }
  } catch {
    return { ok: false, reason: 'refund-failed' }
  }
}
