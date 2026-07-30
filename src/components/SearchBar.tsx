import type { Place } from '../types'
import { ExternalArrowIcon, MicIcon, RouteIcon, ChevronDownIcon, BackIcon } from './Icons'

interface SearchBarProps {
  value: string
  onChange: (v: string) => void
  onFocus?: () => void
  onClick?: () => void
  onMic?: () => void
  onBack?: () => void
  autoFocus?: boolean
  readOnly?: boolean
}

export function SearchBar({
  value,
  onChange,
  onFocus,
  onClick,
  onMic,
  onBack,
  autoFocus,
  readOnly,
}: SearchBarProps) {
  return (
    <div className="search-row">
      {onBack ? (
        <button type="button" className="back-btn" aria-label="Back" onClick={onBack}>
          <BackIcon />
        </button>
      ) : null}
      <label className="search-bar" onClick={onClick}>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={onFocus}
          onClick={onClick}
          placeholder="Search Locations"
          autoFocus={autoFocus}
          readOnly={readOnly}
        />
        <button
          type="button"
          className="mic-btn"
          aria-label="Voice search"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onMic?.()
          }}
        >
          <MicIcon />
        </button>
      </label>
    </div>
  )
}

interface PlaceListProps {
  places: Place[]
  onSelect: (place: Place) => void
}

export function PlaceList({ places, onSelect }: PlaceListProps) {
  return (
    <div className="place-list">
      {places.map((place) => (
        <button
          key={place.id}
          type="button"
          className="place-item"
          onClick={() => onSelect(place)}
        >
          <span className="pin-icon" aria-hidden>
            <svg viewBox="0 0 24 24">
              <path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11z" />
              <circle cx="12" cy="10" r="2.2" />
            </svg>
          </span>
          <span className="name">{place.shortName}</span>
          <span className="route-icon" aria-hidden>
            <RouteIcon />
          </span>
          <span className="route-text">{place.routeHint}</span>
        </button>
      ))}
    </div>
  )
}

export function DestRow({
  label,
  onClick,
}: {
  label: string
  onClick: () => void
}) {
  return (
    <button type="button" className="dest-item" onClick={onClick}>
      <span>{label}</span>
      <ExternalArrowIcon />
    </button>
  )
}

export function FilterButton({
  label,
  open,
  onToggle,
}: {
  label: string
  open: boolean
  onToggle: () => void
}) {
  return (
    <button type="button" className="filter-btn" onClick={onToggle} aria-expanded={open}>
      {label}
      <ChevronDownIcon />
    </button>
  )
}
