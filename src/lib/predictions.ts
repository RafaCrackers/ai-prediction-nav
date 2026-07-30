import { getPlace, haversineKm, PLACES, USER_LOCATION } from '../data/locations'
import type { Place, PredictionType, VisitRecord } from '../types'

export function getFavoriteCategory(history: VisitRecord[]): Place['category'] | null {
  if (history.length === 0) return null
  const scores = new Map<Place['category'], number>()
  for (const visit of history) {
    const place = getPlace(visit.placeId)
    if (!place) continue
    scores.set(place.category, (scores.get(place.category) ?? 0) + visit.count)
  }
  let best: Place['category'] | null = null
  let bestScore = 0
  for (const [cat, score] of scores) {
    if (score > bestScore) {
      best = cat
      bestScore = score
    }
  }
  return best
}

export function getAnchorPoints(history: VisitRecord[], limit = 3): Place[] {
  return [...history]
    .sort((a, b) => b.count - a.count)
    .map((v) => getPlace(v.placeId))
    .filter((p): p is Place => Boolean(p))
    .slice(0, limit)
}

export function getRecommendations(
  type: PredictionType,
  history: VisitRecord[],
  excludeIds: string[] = [],
  limit = 5,
): Place[] {
  const visitedIds = new Set(history.map((h) => h.placeId))
  const candidates = PLACES.filter(
    (p) => !excludeIds.includes(p.id) && p.id !== 'dlsu-razon',
  )

  if (type === 'nearest') {
    // Closest places to the user's current location
    return [...candidates]
      .sort(
        (a, b) =>
          haversineKm(USER_LOCATION, a) - haversineKm(USER_LOCATION, b),
      )
      .slice(0, limit)
  }

  if (type === 'favorite') {
    // Only places matching the user's most-visited category
    const fav = getFavoriteCategory(history)
    if (!fav) {
      return candidates.slice(0, limit)
    }
    return candidates
      .filter((p) => p.category === fav)
      .sort(
        (a, b) =>
          haversineKm(USER_LOCATION, a) - haversineKm(USER_LOCATION, b),
      )
      .slice(0, limit)
  }

  // mostVisited — rank by visit frequency, then proximity to frequent anchors
  const countMap = new Map(history.map((h) => [h.placeId, h.count]))
  const anchors = getAnchorPoints(history)
  const ranked = [...candidates]
    .map((place) => {
      const visitCount = countMap.get(place.id) ?? 0
      const nearAnchor = anchors.length
        ? Math.min(...anchors.map((a) => haversineKm(a, place)))
        : haversineKm(USER_LOCATION, place)
      const score =
        visitCount * 20 +
        (visitedIds.has(place.id) ? 8 : 0) -
        nearAnchor
      return { place, score, visitCount }
    })
    .sort((a, b) => b.score - a.score || a.place.shortName.localeCompare(b.place.shortName))
    .map((x) => x.place)

  // Prefer already-visited places first; fill with nearby new suggestions
  const visited = ranked.filter((p) => visitedIds.has(p.id))
  const fresh = ranked.filter((p) => !visitedIds.has(p.id))
  return [...visited, ...fresh].slice(0, limit)
}

export function searchPlaces(query: string, limit = 8): Place[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return PLACES.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.shortName.toLowerCase().includes(q) ||
      p.address.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q),
  ).slice(0, limit)
}

export async function fetchDrivingRoute(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
): Promise<{
  coordinates: [number, number][]
  distanceKm: number
  durationMin: number
} | null> {
  const url =
    `https://router.project-osrm.org/route/v1/driving/` +
    `${from.lng},${from.lat};${to.lng},${to.lat}` +
    `?overview=full&geometries=geojson`

  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const data = await res.json()
    const route = data.routes?.[0]
    if (!route) return null
    const coordinates = (route.geometry.coordinates as [number, number][]).map(
      ([lng, lat]) => [lat, lng] as [number, number],
    )
    return {
      coordinates,
      distanceKm: route.distance / 1000,
      durationMin: Math.round(route.duration / 60),
    }
  } catch {
    return null
  }
}
