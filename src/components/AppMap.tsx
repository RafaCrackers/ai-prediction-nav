import { useEffect, useMemo } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  CircleMarker,
  useMap,
} from 'react-leaflet'
import L from 'leaflet'
import type { Place } from '../types'
import { USER_LOCATION } from '../data/locations'

const pinIcon = new L.DivIcon({
  className: 'custom-pin',
  html: `<svg width="28" height="36" viewBox="0 0 28 36" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 0C6.8 0 1 5.8 1 13c0 9.5 13 23 13 23s13-13.5 13-23C27 5.8 21.2 0 14 0z" fill="#111"/>
    <circle cx="14" cy="13" r="5" fill="#fff"/>
  </svg>`,
  iconSize: [28, 36],
  iconAnchor: [14, 36],
})

const pinMuted = new L.DivIcon({
  className: 'custom-pin',
  html: `<svg width="22" height="28" viewBox="0 0 28 36" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 0C6.8 0 1 5.8 1 13c0 9.5 13 23 13 23s13-13.5 13-23C27 5.8 21.2 0 14 0z" fill="#666"/>
    <circle cx="14" cy="13" r="5" fill="#fff"/>
  </svg>`,
  iconSize: [22, 28],
  iconAnchor: [11, 28],
})

function FitBounds({
  points,
  route,
}: {
  points: { lat: number; lng: number }[]
  route?: [number, number][]
}) {
  const map = useMap()
  const key = [
    ...points.map((p) => `${p.lat.toFixed(4)},${p.lng.toFixed(4)}`),
    `r${route?.length ?? 0}`,
  ].join('|')

  useEffect(() => {
    const latLngs: L.LatLngExpression[] = [
      ...points.map((p) => [p.lat, p.lng] as [number, number]),
      ...(route ?? []),
    ]
    if (latLngs.length === 0) return
    if (latLngs.length === 1) {
      map.setView(latLngs[0], 14)
      return
    }
    map.fitBounds(L.latLngBounds(latLngs), { padding: [36, 36] })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed by serialized coords
  }, [map, key])
  return null
}

interface Props {
  places?: Place[]
  selectedId?: string | null
  routeCoords?: [number, number][]
  showUser?: boolean
  className?: string
  interactive?: boolean
}

export function AppMap({
  places = [],
  selectedId,
  routeCoords,
  showUser = true,
  className = 'map-panel',
  interactive = true,
}: Props) {
  const center = useMemo(
    () => [USER_LOCATION.lat, USER_LOCATION.lng] as [number, number],
    [],
  )

  const fitPoints = useMemo(() => {
    const pts = places.map((p) => ({ lat: p.lat, lng: p.lng }))
    if (showUser) pts.push({ lat: USER_LOCATION.lat, lng: USER_LOCATION.lng })
    return pts
  }, [places, showUser])

  return (
    <div className={className}>
      <MapContainer
        center={center}
        zoom={13}
        zoomControl={false}
        attributionControl={false}
        dragging={interactive}
        scrollWheelZoom={interactive}
        doubleClickZoom={interactive}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          className="grayscale-tiles"
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        <FitBounds points={fitPoints} route={routeCoords} />
        {showUser ? (
          <CircleMarker
            center={[USER_LOCATION.lat, USER_LOCATION.lng]}
            radius={8}
            pathOptions={{
              color: '#111',
              fillColor: '#111',
              fillOpacity: 1,
              weight: 2,
            }}
          />
        ) : null}
        {places.map((place) => (
          <Marker
            key={place.id}
            position={[place.lat, place.lng]}
            icon={place.id === selectedId ? pinIcon : pinMuted}
          />
        ))}
        {routeCoords && routeCoords.length > 1 ? (
          <Polyline
            positions={routeCoords}
            pathOptions={{ color: '#111', weight: 4, opacity: 0.9 }}
          />
        ) : null}
      </MapContainer>
    </div>
  )
}
