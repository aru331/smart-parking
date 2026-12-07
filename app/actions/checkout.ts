'use server'

import { createHmac } from 'node:crypto'
import { headers } from 'next/headers'
import { getStripe } from '@/lib/stripe'
import { createAdminClient } from '@/lib/supabase/admin'
import { isParkingLotId } from '@/lib/parking-locations'
import type { Lang } from '@/lib/i18n'

export type ParkingCheckoutInput = {
  lotId: string
  spot: string
  hours: number
  plate: string
  lang: Lang
  attemptId: string
}

const ALLOWED_HOURS = new Set([1, 2, 3, 5, 8, 24])
const SUPPORTED_LANGUAGES = new Set<Lang>(['kk', 'ru', 'en'])

export async function createParkingCheckoutSession(input: ParkingCheckoutInput) {
  if (!input || typeof input !== 'object') throw new Error('Invalid booking')
  if (!isParkingLotId(input.lotId) || !/^([A-C])([1-8])$/.test(input.spot)) {
    throw new Error('Invalid parking spot')
  }
  if (!ALLOWED_HOURS.has(input.hours)) throw new Error('Invalid duration')
  if (!/^[0-9]{3}\s?[A-ZА-Я]{2,3}\s?[0-9]{2}$/i.test(input.plate.trim())) {
    throw new Error('Invalid plate')
  }
  if (!SUPPORTED_LANGUAGES.has(input.lang)) throw new Error('Invalid language')
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.attemptId)) {
    throw new Error('Invalid checkout attempt')
  }

  const supabase = createAdminClient()
  const { error: expiryError } = await supabase.rpc('expire_pending_parking_bookings')
  if (expiryError) throw new Error('Unable to refresh parking availability')

  const { data: lot, error: lotError } = await supabase
    .from('parking_lots')
    .select('id, price_per_hour')
    .eq('id', input.lotId)
    .maybeSingle()
  if (lotError || !lot) throw new Error('Parking lot is unavailable')

  const { data: parkingSpot, error: spotError } = await supabase
    .from('spots')
    .select('id, status')
    .eq('lot_id', input.lotId)
    .eq('label', input.spot)
    .maybeSingle()
  if (spotError || !parkingSpot || parkingSpot.status !== 'free') {
    throw new Error('Parking spot is unavailable')
  }

  const normalizedPlate = input.plate.trim().toUpperCase()
  const baseTotal = lot.price_per_hour * input.hours
  const total = input.hours >= 24 ? Math.round(baseTotal * 0.6) : baseTotal
  const { data: bookingId, error: reservationError } = await supabase.rpc('reserve_parking_spot', {
    p_attempt_id: input.attemptId,
    p_spot_id: parkingSpot.id,
    p_plate: normalizedPlate,
    p_hours: input.hours,
    p_amount: total,
  })
  if (reservationError || typeof bookingId !== 'string') {
    throw new Error('Unable to reserve this parking spot')
  }

  const { data: booking, error: bookingError } = await supabase
    .from('bookings')
    .select('status')
    .eq('id', bookingId)
    .maybeSingle()
  if (bookingError || booking?.status !== 'pending') {
    throw new Error('This checkout attempt is no longer active')
  }

  const stripe = getStripe()
  const cancelToken = createHmac('sha256', process.env.STRIPE_SECRET_KEY!)
    .update(`parking-cancel:${input.attemptId}`)
    .digest('hex')
  const requestHeaders = await headers()
  const host = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host')
  if (!host) throw new Error('Unable to determine site URL')
  const forwardedProtocol = requestHeaders.get('x-forwarded-proto')?.split(',')[0]?.trim()
  const protocol = forwardedProtocol ?? (host.includes('localhost') ? 'http' : 'https')
  if (protocol !== 'http' && protocol !== 'https') throw new Error('Invalid site protocol')
  const siteOrigin = new URL(`${protocol}://${host}`).origin
  const requestOrigin = requestHeaders.get('origin')
  if (requestOrigin && new URL(requestOrigin).origin !== siteOrigin) throw new Error('Invalid request origin')

  const session = await stripe.checkout.sessions.create(
    {
      mode: 'payment',
      ui_mode: 'hosted_page',
      allowed_payment_method_types: ['card'],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'kzt',
            unit_amount: total * 100,
            product_data: {
              name: `Parking ${input.lotId} · ${input.spot}`,
              description: `${input.hours} hour${input.hours === 1 ? '' : 's'}`,
            },
          },
        },
      ],
      metadata: {
        lotId: input.lotId,
        spot: input.spot,
        hours: String(input.hours),
        plate: normalizedPlate,
        lang: input.lang,
        bookingId,
        cancelToken,
      },
      success_url: `${siteOrigin}/payment-success?session_id={CHECKOUT_SESSION_ID}&lang=${input.lang}`,
      cancel_url: `${siteOrigin}/?payment=cancelled#booking`,
    },
    { idempotencyKey: `parking-checkout-${input.attemptId}` },
  )

  if (!session.url) throw new Error('Unable to create checkout session')

  const { data: savedBooking, error: saveError } = await supabase
    .from('bookings')
    .update({
      stripe_session_id: session.id,
      expires_at: new Date((session.expires_at + 60 * 60) * 1000).toISOString(),
    })
    .eq('id', bookingId)
    .eq('status', 'pending')
    .select('id')
    .maybeSingle()

  if (saveError || !savedBooking) {
    await stripe.checkout.sessions.expire(session.id).catch(() => undefined)
    throw new Error('Unable to save the parking reservation')
  }

  return { url: session.url, sessionId: session.id, cancelToken }
}
