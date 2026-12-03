'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'
import { Clock3, LocateFixed, LoaderCircle, MapPin, Navigation, Route as RouteIcon } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { parkingDestinations, type ParkingLotId } from '@/lib/parking-locations'
import type { MapCoordinate } from '@/components/gps-navigation-map'

const GpsNavigationMap = dynamic(
  () => import('@/components/gps-navigation-map').then((module) => module.GpsNavigationMap),
  { ssr: false },
)

type RoutePoint = [number, number]
type RouteResponse = {
  code: string
  routes?: Array<{
    distance: number
    duration: number
    geometry: { coordinates: [number, number][] }
  }>
}
type Notice = { kind: 'error' | 'success'; text: string } | null

export function GpsNavigationPage({ initialLotId }: { initialLotId: ParkingLotId }) {
  const { t } = useLang()
  const [selectedLotId, setSelectedLotId] = useState<ParkingLotId>(initialLotId)
  const [userPosition, setUserPosition] = useState<MapCoordinate | null>(null)
  const [route, setRoute] = useState<RoutePoint[] | null>(null)
  const [distanceMeters, setDistanceMeters] = useState<number | null>(null)
  const [durationSeconds, setDurationSeconds] = useState<number | null>(null)
  const [locating, setLocating] = useState(false)
  const [routing, setRouting] = useState(false)
  const [notice, setNotice] = useState<Notice>(null)

  const destination = parkingDestinations[selectedLotId]
  const destinationLabel = t.booking.lots[selectedLotId]
  const googleMapsUrl = new URL('https://www.google.com/maps/dir/')
  googleMapsUrl.searchParams.set('api', '1')
  googleMapsUrl.searchParams.set('destination', `${destination.lat},${destination.lng}`)
  googleMapsUrl.searchParams.set('travelmode', 'driving')
  if (userPosition) {
    googleMapsUrl.searchParams.set('origin', `${userPosition.lat},${userPosition.lng}`)
  }

  function clearRoute() {
    setRoute(null)
    setDistanceMeters(null)
    setDurationSeconds(null)
  }

  function detectLocation() {
    setNotice(null)
    clearRoute()

    if (!('geolocation' in navigator)) {
      setNotice({ kind: 'error', text: t.gps.unsupported })
      return
    }

    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserPosition({ lat: position.coords.latitude, lng: position.coords.longitude })
        setNotice({ kind: 'success', text: t.gps.locationReady })
        setLocating(false)
      },
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? t.gps.permissionDenied
          : error.code === error.TIMEOUT
            ? t.gps.timeout
            : t.gps.positionUnavailable
        setNotice({ kind: 'error', text: message })
        setLocating(false)
      },
      { enableHighAccuracy: true, maximumAge: 30_000, timeout: 15_000 },
    )
  }

  async function showRoute() {
    if (!userPosition) {
      setNotice({ kind: 'error', text: t.gps.needLocate })
      return
    }

    setRouting(true)
    setNotice(null)
    clearRoute()

    const routeUrl = new URL(
      `https://router.project-osrm.org/route/v1/driving/${userPosition.lng},${userPosition.lat};${destination.lng},${destination.lat}`,
    )
    routeUrl.searchParams.set('overview', 'full')
    routeUrl.searchParams.set('geometries', 'geojson')

    try {
      const response = await fetch(routeUrl, { signal: AbortSignal.timeout(15_000) })
      if (!response.ok) throw new Error('Routing service request failed')

      const result = (await response.json()) as RouteResponse
      const selectedRoute = result.routes?.[0]
      if (result.code !== 'Ok' || !selectedRoute?.geometry?.coordinates?.length) {
        throw new Error('No route returned')
      }

      setRoute(selectedRoute.geometry.coordinates.map(([lng, lat]) => [lat, lng]))
      setDistanceMeters(selectedRoute.distance)
      setDurationSeconds(selectedRoute.duration)
      setNotice({ kind: 'success', text: t.gps.routeReady })
    } catch {
      setNotice({ kind: 'error', text: t.gps.routeError })
    } finally {
      setRouting(false)
    }
  }

  return (
    <main className="py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4">
        <header className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{t.gps.eyebrow}</p>
          <h1 className="mt-2 text-balance font-display text-2xl font-bold md:text-4xl">{t.gps.title}</h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">{t.gps.description}</p>
        </header>

        <div className="mt-8 grid gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
          <section aria-label={t.gps.controlsLabel} className="rounded-2xl border bg-card p-5 md:p-6">
            <label htmlFor="parking-destination" className="text-sm font-semibold">{t.gps.chooseParking}</label>
            <div className="relative mt-2">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <select
                id="parking-destination"
                value={selectedLotId}
                onChange={(event) => {
                  setSelectedLotId(event.target.value as ParkingLotId)
                  clearRoute()
                  setNotice(null)
                }}
                className="w-full appearance-none rounded-lg border bg-background py-3 pl-10 pr-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {Object.keys(parkingDestinations).map((lotId) => (
                  <option key={lotId} value={lotId}>{t.booking.lots[lotId as ParkingLotId]}</option>
                ))}
              </select>
            </div>

            <div className="mt-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={detectLocation}
                disabled={locating}
                aria-busy={locating}
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-wait disabled:opacity-70"
              >
                {locating ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <LocateFixed className="size-4" aria-hidden="true" />}
                {locating ? t.gps.locating : t.gps.detect}
              </button>
              <button
                type="button"
                onClick={showRoute}
                disabled={!userPosition || routing}
                aria-busy={routing}
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {routing ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <RouteIcon className="size-4" aria-hidden="true" />}
                {routing ? t.gps.routing : t.gps.showRoute}
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t.gps.locationHint}</p>
            {notice && (
              <p role={notice.kind === 'error' ? 'alert' : 'status'} aria-live={notice.kind === 'error' ? 'assertive' : 'polite'} className={`mt-4 rounded-lg border p-3 text-sm leading-relaxed ${notice.kind === 'error' ? 'border-destructive/30 bg-destructive/5 text-destructive' : 'border-success/30 bg-success/10 text-foreground'}`}>
                {notice.text}
              </p>
            )}

            {(distanceMeters !== null || durationSeconds !== null) && (
              <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl border bg-background p-4">
                {distanceMeters !== null && (
                  <div>
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground"><RouteIcon className="size-3.5" aria-hidden="true" />{t.gps.distance}</dt>
                    <dd className="mt-1 font-semibold">{(distanceMeters / 1000).toFixed(1)} {t.gps.kilometers}</dd>
                  </div>
                )}
                {durationSeconds !== null && (
                  <div>
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground"><Clock3 className="size-3.5" aria-hidden="true" />{t.gps.duration}</dt>
                    <dd className="mt-1 font-semibold">{Math.max(1, Math.round(durationSeconds / 60))} {t.gps.minutes}</dd>
                  </div>
                )}
              </dl>
            )}

            <a
              href={googleMapsUrl.toString()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-3 text-center text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Navigation className="size-4" aria-hidden="true" />
              {t.gps.openGoogle}
            </a>
          </section>

          <section aria-label={t.gps.mapLabel} className="min-w-0 rounded-2xl border bg-card p-3 sm:p-4">
            <div className="h-96 overflow-hidden rounded-xl bg-muted md:h-[32rem]">
              <GpsNavigationMap
                destination={destination}
                destinationLabel={destinationLabel}
                locationLabel={t.gps.locationLabel}
                route={route}
                userPosition={userPosition}
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
              <span>{t.gps.mapHint}</span>
              <span className="inline-flex items-center gap-1"><MapPin className="size-3.5 text-accent-foreground" aria-hidden="true" />{destinationLabel}</span>
            </div>
            <p className="sr-only" aria-live="polite">
              {userPosition
                ? `${t.gps.locationLabel}: ${userPosition.lat.toFixed(5)}, ${userPosition.lng.toFixed(5)}. ${t.gps.destinationLabel}: ${destinationLabel}.`
                : `${t.gps.destinationLabel}: ${destinationLabel}.`}
            </p>
          </section>
        </div>
      </div>
    </main>
  )
}
