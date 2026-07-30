import { AnimatePresence, motion } from 'framer-motion'
import type { ScreenId } from '../types'
import { HomeIcon, MapPinIcon, ProfileIcon } from './Icons'

interface Props {
  active: ScreenId
  onHome: () => void
  onMap: () => void
  onComingSoon: (label: string) => void
}

export function BottomNav({ active, onHome, onMap, onComingSoon }: Props) {
  const mapActive = active === 'map' || active === 'search' || active === 'predict' || active === 'route'
  return (
    <nav className="bottom-nav" aria-label="Primary">
      <button
        type="button"
        className={`nav-btn${active === 'home' ? ' active' : ''}`}
        aria-label="Home"
        onClick={onHome}
      >
        <HomeIcon />
      </button>
      <button
        type="button"
        className={`nav-btn${mapActive ? ' active' : ''}`}
        aria-label="Map"
        onClick={onMap}
      >
        <MapPinIcon />
      </button>
      <button
        type="button"
        className="nav-btn"
        aria-label="Profile"
        onClick={() => onComingSoon('Profile')}
      >
        <ProfileIcon />
      </button>
    </nav>
  )
}

export function Toast({ message }: { message: string | null }) {
  return (
    <AnimatePresence>
      {message ? (
        <motion.div
          className="toast"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.22 }}
        >
          {message}
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
