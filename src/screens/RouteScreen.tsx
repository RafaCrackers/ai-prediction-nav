import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { USER_LOCATION } from '../data/locations'
import { fetchDrivingRoute } from '../lib/predictions'
import type { Place } from '../types'
import { AppMap } from '../components/AppMap'
import { SearchBar } from '../components/SearchBar'

interface Props {
  place: Place
  onBack: () => void
  onGoHome: () => void
  onNavigationStart: (place: Place) => void
  onComingSoon: (label: string) => void
}

export function RouteScreen({
  place,
  onBack,
  onGoHome,
  onNavigationStart,
  onComingSoon,
}: Props) {
  const [route, setRoute] = useState<[number, number][] | null>(null)
  const [distanceKm, setDistanceKm] = useState<number | null>(null)
  const [durationMin, setDurationMin] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  // Navigation begins as soon as this screen opens — add to visit history
  useEffect(() => {
    onNavigationStart(place)
  }, [place, onNavigationStart])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(false)
    setRoute(null)
    fetchDrivingRoute(USER_LOCATION, place).then((result) => {
      if (cancelled) return
      if (!result) {
        setError(true)
        setRoute([
          [USER_LOCATION.lat, USER_LOCATION.lng],
          [place.lat, place.lng],
        ])
        setDistanceKm(null)
        setDurationMin(null)
      } else {
        setRoute(result.coordinates)
        setDistanceKm(result.distanceKm)
        setDurationMin(result.durationMin)
      }
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [place])

  return (
    <motion.div
      className="screen route-screen"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.3 }}
    >
      <div className="route-top">
        <SearchBar
          value={place.shortName}
          onChange={() => undefined}
          onBack={onBack}
          onMic={() => onComingSoon('Voice search')}
          readOnly
        />
      </div>

      <div className="route-map-wrap">
        <AppMap
          key={`route-${place.id}`}
          className="map-panel route-full"
          places={[place]}
          selectedId={place.id}
          routeCoords={route ?? undefined}
          showUser
        />
      </div>

      <div className="route-sheet">
        <span className="badge">Navigating</span>
        <h2>{place.name}</h2>
        <div className="route-address">{place.address}</div>
        <div className="route-meta">
          <span>
            Route: <strong>{place.routeHint}</strong>
          </span>
        </div>
        <div className="route-meta">
          {loading ? (
            <span>Tracing road route…</span>
          ) : error ? (
            <span>Showing direct path (routing unavailable)</span>
          ) : (
            <>
              <span>
                Distance: <strong>{distanceKm?.toFixed(1)} km</strong>
              </span>
              <span>
                ETA: <strong>{durationMin} min</strong>
              </span>
            </>
          )}
        </div>
        <button type="button" className="secondary-cta" onClick={onGoHome}>
          Back to Home
        </button>
      </div>
    </motion.div>
  )
}
