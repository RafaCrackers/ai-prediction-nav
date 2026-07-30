import { motion } from 'framer-motion'
import { USER_LOCATION } from '../data/locations'
import { AppMap } from '../components/AppMap'
import { SearchBar } from '../components/SearchBar'

interface Props {
  onSearchFocus: () => void
  onComingSoon: (label: string) => void
}

export function MapScreen({ onSearchFocus, onComingSoon }: Props) {
  return (
    <motion.div
      className="screen"
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.985 }}
      transition={{ duration: 0.28 }}
    >
      <div className="screen-scroll map-mode">
        <SearchBar
          value=""
          onChange={() => onSearchFocus()}
          onFocus={onSearchFocus}
          onClick={onSearchFocus}
          onMic={() => onComingSoon('Voice search')}
          readOnly
        />

        <AppMap className="map-panel tall" showUser />

        <div className="map-controls">
          <button
            type="button"
            className="control-row"
            onClick={() => onComingSoon('3D View')}
          >
            <span>3D View</span>
            <span className="toggle" aria-hidden />
          </button>
          <button
            type="button"
            className="control-row"
            onClick={() => onComingSoon('Crowd Density')}
          >
            Crowd Density
          </button>
          <button
            type="button"
            className="control-row"
            onClick={() => onComingSoon('Transpo Hot-spots')}
          >
            Transpo Hot-spots
          </button>
        </div>

        <hr className="divider" />

        <div className="location-desc">
          <span className="badge">Current Location</span>
          <h3>{USER_LOCATION.label}</h3>
          <p>
            You are near De La Salle University along Taft Avenue. Nearby landmarks
            include Robinsons Place Manila, Philippine General Hospital, and the
            CCP Complex along Roxas Boulevard.
          </p>
        </div>
      </div>
    </motion.div>
  )
}
