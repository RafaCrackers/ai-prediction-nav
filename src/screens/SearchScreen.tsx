import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { getPlace } from '../data/locations'
import { getRecommendations, searchPlaces } from '../lib/predictions'
import type { Place, PredictionType, VisitRecord } from '../types'
import { PREDICTION_LABELS } from '../types'
import { FilterButton, PlaceList, SearchBar } from '../components/SearchBar'

interface Props {
  history: VisitRecord[]
  query: string
  onQueryChange: (q: string) => void
  onBack: () => void
  onPickType: (type: PredictionType) => void
  onPickPlace: (place: Place) => void
  onComingSoon: (label: string) => void
}

export function SearchScreen({
  history,
  query,
  onQueryChange,
  onBack,
  onPickType,
  onPickPlace,
  onComingSoon,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const hasHistory = history.length > 0

  const recommendations = useMemo(
    () => (hasHistory ? getRecommendations('mostVisited', history, [], 5) : []),
    [hasHistory, history],
  )

  const previous = useMemo(
    () =>
      history
        .slice()
        .sort((a, b) => b.visitedAt.localeCompare(a.visitedAt))
        .map((v) => getPlace(v.placeId))
        .filter((p): p is Place => Boolean(p))
        .slice(0, 4),
    [history],
  )

  const manualResults = useMemo(() => searchPlaces(query, 8), [query])

  return (
    <motion.div
      className="screen"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.28 }}
    >
      <div className="screen-scroll">
        <SearchBar
          value={query}
          onChange={onQueryChange}
          onBack={onBack}
          autoFocus
          onMic={() => onComingSoon('Voice search')}
        />

        {query.trim() ? (
          <>
            <div className="rec-header">
              <h2>Search Results</h2>
            </div>
            {manualResults.length === 0 ? (
              <div className="empty-state">
                No places matched “{query}”. Try malls, hospitals, or universities
                around Metro Manila.
              </div>
            ) : (
              <PlaceList places={manualResults} onSelect={onPickPlace} />
            )}
          </>
        ) : (
          <>
            <div className="rec-header">
              <h2>Recommendations:</h2>
              {hasHistory ? (
                <FilterButton
                  label={PREDICTION_LABELS.mostVisited}
                  open={menuOpen}
                  onToggle={() => setMenuOpen((v) => !v)}
                />
              ) : null}
            </div>

            <AnimatePresence>
              {menuOpen ? (
                <motion.div
                  className="filter-menu"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                >
                  {(Object.keys(PREDICTION_LABELS) as PredictionType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setMenuOpen(false)
                        onPickType(type)
                      }}
                    >
                      {PREDICTION_LABELS[type]}
                    </button>
                  ))}
                </motion.div>
              ) : null}
            </AnimatePresence>

            {hasHistory ? (
              <>
                <div className="type-chips">
                  {(Object.keys(PREDICTION_LABELS) as PredictionType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      className="type-chip"
                      onClick={() => onPickType(type)}
                    >
                      {PREDICTION_LABELS[type]}
                    </button>
                  ))}
                </div>
                <PlaceList
                  places={recommendations}
                  onSelect={(place) => onPickPlace(place)}
                />
              </>
            ) : (
              <div className="empty-state">
                No previous travel history yet. Search manually for a mall,
                hospital, university, or landmark to begin.
              </div>
            )}

            <hr className="divider" />

            <h2 className="section-title">Previously Visited</h2>
            {previous.length === 0 ? (
              <div className="empty-state">Your visit history will appear here.</div>
            ) : (
              <PlaceList places={previous} onSelect={onPickPlace} />
            )}
          </>
        )}
      </div>
    </motion.div>
  )
}
