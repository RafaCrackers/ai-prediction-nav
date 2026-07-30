import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { getPlace } from '../data/locations'
import { getFavoriteCategory, getRecommendations } from '../lib/predictions'
import type { Place, PredictionType, VisitRecord } from '../types'
import { CATEGORY_LABELS, PREDICTION_LABELS } from '../types'
import { AppMap } from '../components/AppMap'
import { FilterButton, PlaceList, SearchBar } from '../components/SearchBar'

interface Props {
  history: VisitRecord[]
  predictionType: PredictionType
  onChangeType: (type: PredictionType) => void
  onBack: () => void
  onPickPlace: (place: Place) => void
  onComingSoon: (label: string) => void
}

const TYPES = Object.keys(PREDICTION_LABELS) as PredictionType[]

export function PredictScreen({
  history,
  predictionType,
  onChangeType,
  onBack,
  onPickPlace,
  onComingSoon,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false)

  const recommendations = useMemo(
    () => getRecommendations(predictionType, history, [], 5),
    [predictionType, history],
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

  const favorite = getFavoriteCategory(history)
  const subtitle =
    predictionType === 'favorite' && favorite
      ? `Based on your most visited type: ${CATEGORY_LABELS[favorite]}`
      : predictionType === 'nearest'
        ? 'Places closest to your current location'
        : 'Suggested from your most visited places'

  const selectType = (type: PredictionType) => {
    setMenuOpen(false)
    onChangeType(type)
  }

  return (
    <motion.div
      className="screen"
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      transition={{ duration: 0.3 }}
    >
      <div className="screen-scroll map-mode">
        <SearchBar
          value=""
          onChange={() => undefined}
          onBack={onBack}
          onFocus={onBack}
          onMic={() => onComingSoon('Voice search')}
          readOnly
        />

        <AppMap
          key={`predict-map-${predictionType}`}
          className="map-panel"
          places={recommendations}
          selectedId={recommendations[0]?.id}
          showUser
        />

        <div className="rec-header" style={{ marginTop: 4 }}>
          <h2>Recommendations:</h2>
          <FilterButton
            label={PREDICTION_LABELS[predictionType]}
            open={menuOpen}
            onToggle={() => setMenuOpen((v) => !v)}
          />
        </div>

        <AnimatePresence>
          {menuOpen ? (
            <motion.div
              className="filter-menu"
              style={{ top: 'auto', position: 'relative', right: 'auto', marginBottom: 8 }}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
            >
              {TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  className={type === predictionType ? 'active' : ''}
                  onClick={() => selectType(type)}
                >
                  {PREDICTION_LABELS[type]}
                </button>
              ))}
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="type-chips">
          {TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className={`type-chip${type === predictionType ? ' active' : ''}`}
              onClick={() => selectType(type)}
            >
              {PREDICTION_LABELS[type]}
            </button>
          ))}
        </div>

        <p style={{ margin: '0 0 8px', color: '#6b6b6b', fontSize: '0.82rem' }}>
          {subtitle}
        </p>

        <AnimatePresence mode="wait">
          <motion.div
            key={predictionType}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
          >
            <PlaceList places={recommendations} onSelect={onPickPlace} />
          </motion.div>
        </AnimatePresence>

        <hr className="divider" />

        <h2 className="section-title">Previously Visited</h2>
        <PlaceList places={previous} onSelect={onPickPlace} />
      </div>
    </motion.div>
  )
}
