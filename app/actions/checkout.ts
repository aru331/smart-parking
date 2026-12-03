'use server'

import { createHmac } from 'node:crypto'
import { headers } from 'next/headers'
import { getStripe } from '@/lib/stripe'
import type { Lang } from '@/lib/i18n'

export type ParkingCheckoutInput = {
  lotId: string
  spot: string
  hours: number
  plate: string
  lang: Lang
  attemptId: string
}

const LOTS = {
  station: { pricePerHour: 250, occupied: ['A2', 'A5', 'B1', 'B4', 'B7', 'C3', 'C6'] },
  embankment: { pricePerHour: 200, occupied: ['A1', 'A3', 'A8', 'B2', 'B5', 'C1', 'C4', 'C7'] },
  airport: { pricePerHour: 300, occupied: ['A4', 'B3', 'B6', 'C2', 'C8'] },
} as const

const ALLOWED_HOURS = new Set([1, 2, 3, 5, 8, 24])
const SUPPORTED_LANGUAGES = new Set<Lang>(['kk', 'ru', 'en'])

export async function createParkingCheckoutSession(input: ParkingCheckoutInput) {
  if (!input || typeof input !== 'object') throw new Error('Invalid booking')
  const lot = LOTS[input.lotId as keyof typeof LOTS]
  if (!lot || !/^([A-C])([1-8])$/.test(input.spot) || lot.occupied.includes(input.spot as never)) {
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

  const stripe = getStripe()
  const baseTotal = lot.pricePerHour * input.hours
  const total = input.hours >= 24 ? Math.round(baseTotal * 0.6) : baseTotal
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
        plate: input.plate.trim().toUpperCase(),
        lang: input.lang,
        cancelToken,
      },
      success_url: `${siteOrigin}/payment-success?session_id={CHECKOUT_SESSION_ID}&lang=${input.lang}`,
      cancel_url: `${siteOrigin}/?payment=cancelled#booking`,
    },
    { idempotencyKey: `parking-checkout-${input.attemptId}` },
  )

  if (!session.url) throw new Error('Unable to create checkout session')
  return { url: session.url, sessionId: session.id, cancelToken }
}
