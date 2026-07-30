import { motion } from 'framer-motion'
import { TRAFFIC_ALERTS, getPlace } from '../data/locations'
import type { VisitRecord } from '../types'
import { DestRow } from '../components/SearchBar'
import { AvatarSilhouette } from '../components/Icons'

interface Props {
  history: VisitRecord[]
  onOpenDestination: (placeId: string) => void
  onComingSoon: (label: string) => void
}

export function HomeScreen({ history, onOpenDestination, onComingSoon }: Props) {
  const recent = history
    .slice()
    .sort((a, b) => b.visitedAt.localeCompare(a.visitedAt))
    .slice(0, 5)
    .map((v) => getPlace(v.placeId))
    .filter(Boolean)

  return (
    <motion.div
      className="screen"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28 }}
    >
      <div className="screen-scroll">
        <header className="home-header">
          <h1>
            Welcome,
            <br />
            John Doe
          </h1>
          <button
            type="button"
            className="avatar"
            aria-label="Profile photo"
            onClick={() => onComingSoon('Profile photo')}
          >
            <AvatarSilhouette />
          </button>
        </header>

        <h2 className="section-title">Recent Destinations</h2>
        <div className="dest-list">
          {recent.length === 0 ? (
            <div className="empty-state">
              No recent destinations yet. Open the map and search to start building
              your travel history.
            </div>
          ) : (
            recent.map((place) =>
              place ? (
                <DestRow
                  key={place.id}
                  label={`${place.shortName}`}
                  onClick={() => onOpenDestination(place.id)}
                />
              ) : null,
            )
          )}
        </div>

        <h2 className="section-title">General Traffic Info</h2>
        <div className="alert-list">
          {TRAFFIC_ALERTS.map((alert) => (
            <div key={alert.id} className={`alert-item ${alert.severity}`}>
              <div className="alert-body">
                <div className="alert-title">{alert.title}</div>
                <div className="alert-time">{alert.time}</div>
              </div>
              <button
                type="button"
                className="details-btn"
                onClick={() => onComingSoon('Traffic details')}
              >
                Details
              </button>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
