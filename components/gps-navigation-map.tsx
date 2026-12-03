'use client'

import { useEffect } from 'react'
import * as L from 'leaflet'
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet'

export type MapCoordinate = { lat: number; lng: number }
type RoutePoint = [number, number]

type GpsNavigationMapProps = {
  destination: MapCoordinate
  destinationLabel: string
  locationLabel: string
  route: RoutePoint[] | null
  userPosition: MapCoordinate | null
}

function FitMapToLocations({ destination, userPosition }: Pick<GpsNavigationMapProps, 'destination' | 'userPosition'>) {
  const map = useMap()

  useEffect(() => {
    if (userPosition) {
      const bounds = L.latLngBounds(
        [destination.lat, destination.lng],
        [userPosition.lat, userPosition.lng],
      )
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 })
      return
    }

    map.setView([destination.lat, destination.lng], 13)
  }, [destination.lat, destination.lng, map, userPosition])

  return null
}

export function GpsNavigationMap({
  destination,
  destinationLabel,
  locationLabel,
  route,
  userPosition,
}: GpsNavigationMapProps) {
  return (
    <MapContainer
      center={[destination.lat, destination.lng]}
      zoom={13}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitMapToLocations destination={destination} userPosition={userPosition} />
      {route && <Polyline positions={route} pathOptions={{ color: 'var(--primary)', weight: 5, opacity: 0.85 }} />}
      {userPosition && (
        <CircleMarker
          center={[userPosition.lat, userPosition.lng]}
          radius={10}
          pathOptions={{ color: '#2563eb', fillColor: '#2563eb', fillOpacity: 1, weight: 3 }}
        >
          <Tooltip permanent direction="top" offset={[0, -8]}>{locationLabel}</Tooltip>
        </CircleMarker>
      )}
      <CircleMarker
        center={[destination.lat, destination.lng]}
        radius={11}
        pathOptions={{ color: 'var(--foreground)', fillColor: 'var(--accent)', fillOpacity: 1, weight: 3 }}
      >
        <Tooltip permanent direction="top" offset={[0, -8]}>{destinationLabel}</Tooltip>
      </CircleMarker>
    </MapContainer>
  )
}
