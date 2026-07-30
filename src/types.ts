export type LocationCategory =
  | 'university'
  | 'mall'
  | 'hospital'
  | 'park'
  | 'landmark'
  | 'church'
  | 'museum'
  | 'transit'
  | 'office'
  | 'market'

export type PredictionType = 'nearest' | 'favorite' | 'mostVisited'

export type ScreenId = 'home' | 'map' | 'search' | 'predict' | 'route'

export interface Place {
  id: string
  name: string
  shortName: string
  category: LocationCategory
  address: string
  lat: number
  lng: number
  routeHint: string
}

export interface VisitRecord {
  placeId: string
  visitedAt: string
  count: number
}

export interface TrafficAlert {
  id: string
  title: string
  time: string
  severity: 'high' | 'medium' | 'low'
}

export const PREDICTION_LABELS: Record<PredictionType, string> = {
  nearest: 'Nearest Proximity',
  favorite: 'Favorite Category',
  mostVisited: 'Most Visited',
}

export const CATEGORY_LABELS: Record<LocationCategory, string> = {
  university: 'Universities',
  mall: 'Malls',
  hospital: 'Hospitals',
  park: 'Parks',
  landmark: 'Landmarks',
  church: 'Churches',
  museum: 'Museums',
  transit: 'Transit Hubs',
  office: 'Offices',
  market: 'Markets',
}
