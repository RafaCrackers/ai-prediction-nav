import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { BottomNav, Toast } from './components/BottomNav'
import { INITIAL_HISTORY_IDS, getPlace } from './data/locations'
import { HomeScreen } from './screens/HomeScreen'
import { MapScreen } from './screens/MapScreen'
import { SearchScreen } from './screens/SearchScreen'
import { PredictScreen } from './screens/PredictScreen'
import { RouteScreen } from './screens/RouteScreen'
import type { Place, PredictionType, ScreenId, VisitRecord } from './types'

function seedHistory(): VisitRecord[] {
  const now = Date.now()
  return INITIAL_HISTORY_IDS.map((placeId, index) => ({
    placeId,
    visitedAt: new Date(now - index * 86_400_000).toISOString(),
    count: Math.max(1, 6 - index),
  }))
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('home')
  const [history, setHistory] = useState<VisitRecord[]>(() => seedHistory())
  const [query, setQuery] = useState('')
  const [predictionType, setPredictionType] = useState<PredictionType>('mostVisited')
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [routeReturnTo, setRouteReturnTo] = useState<ScreenId>('search')
  const [toast, setToast] = useState<string | null>(null)
  const pendingVisitId = useRef<string | null>(null)

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(null), 1800)
    return () => window.clearTimeout(id)
  }, [toast])

  const showComingSoon = useCallback((label: string) => {
    setToast(`${label} — coming soon`)
  }, [])

  const addToHistory = useCallback((place: Place) => {
    setHistory((prev) => {
      const existing = prev.find((v) => v.placeId === place.id)
      if (existing) {
        return prev
          .map((v) =>
            v.placeId === place.id
              ? {
                  ...v,
                  count: v.count + 1,
                  visitedAt: new Date().toISOString(),
                }
              : v,
          )
          .sort((a, b) => b.visitedAt.localeCompare(a.visitedAt))
      }
      return [
        {
          placeId: place.id,
          count: 1,
          visitedAt: new Date().toISOString(),
        },
        ...prev,
      ]
    })
  }, [])

  const openRoute = useCallback((place: Place, from: ScreenId) => {
    pendingVisitId.current = place.id
    setSelectedPlace(place)
    setRouteReturnTo(from === 'route' ? 'search' : from)
    setScreen('route')
  }, [])

  const handleNavigationStart = useCallback(
    (place: Place) => {
      if (pendingVisitId.current !== place.id) return
      pendingVisitId.current = null
      addToHistory(place)
      setToast(`Added ${place.shortName} to previously visited`)
    },
    [addToHistory],
  )

  const content = useMemo(() => {
    switch (screen) {
      case 'home':
        return (
          <HomeScreen
            key="home"
            history={history}
            onOpenDestination={(placeId) => {
              const place = getPlace(placeId)
              if (place) openRoute(place, 'home')
            }}
            onComingSoon={showComingSoon}
          />
        )
      case 'map':
        return (
          <MapScreen
            key="map"
            onSearchFocus={() => {
              setQuery('')
              setScreen('search')
            }}
            onComingSoon={showComingSoon}
          />
        )
      case 'search':
        return (
          <SearchScreen
            key="search"
            history={history}
            query={query}
            onQueryChange={setQuery}
            onBack={() => setScreen('map')}
            onPickType={(type) => {
              setPredictionType(type)
              setScreen('predict')
            }}
            onPickPlace={(place) => openRoute(place, 'search')}
            onComingSoon={showComingSoon}
          />
        )
      case 'predict':
        return (
          <PredictScreen
            key="predict"
            history={history}
            predictionType={predictionType}
            onChangeType={setPredictionType}
            onBack={() => setScreen('search')}
            onPickPlace={(place) => openRoute(place, 'predict')}
            onComingSoon={showComingSoon}
          />
        )
      case 'route':
        return selectedPlace ? (
          <RouteScreen
            key={`route-${selectedPlace.id}`}
            place={selectedPlace}
            onBack={() => setScreen(routeReturnTo)}
            onGoHome={() => setScreen('home')}
            onNavigationStart={handleNavigationStart}
            onComingSoon={showComingSoon}
          />
        ) : null
      default:
        return null
    }
  }, [
    screen,
    history,
    query,
    predictionType,
    selectedPlace,
    routeReturnTo,
    openRoute,
    handleNavigationStart,
    showComingSoon,
  ])

  return (
    <div className="app-shell">
      <div className="phone" role="application" aria-label="AI Prediction Navigation">
        <AnimatePresence mode="wait">{content}</AnimatePresence>
        <BottomNav
          active={screen}
          onHome={() => setScreen('home')}
          onMap={() => setScreen('map')}
          onComingSoon={showComingSoon}
        />
        <Toast message={toast} />
      </div>
    </div>
  )
}
