import { decodeDigipin, formatDigipin, isInDigipinArea, type LatLon } from './digipin'

export function formatCoords(lat: number, lng: number): string {
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`
}

const NUM = String.raw`[-+]?\d+(?:\.\d+)?`
const COORD_RE = new RegExp(String.raw`^\s*(${NUM})\s*(?:,|;|\s)\s*(${NUM})\s*$`)

/** Parse "28.62, 77.22" (comma, semicolon or space separated). Returns null if not a valid pair. */
export function parseCoordinates(text: string): LatLon | null {
  const m = COORD_RE.exec(text)
  if (!m) return null
  const latitude = Number(m[1])
  const longitude = Number(m[2])
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null
  return { latitude, longitude }
}

export type SearchIntent =
  | { kind: 'digipin'; digipin: string; point: LatLon }
  | { kind: 'coordinates'; point: LatLon }
  | { kind: 'place'; query: string }
  | { kind: 'empty' }

/** Decide what a search-box entry means. */
export function classifySearch(text: string): SearchIntent {
  const q = text.trim()
  if (!q) return { kind: 'empty' }
  const pin = formatDigipin(q)
  const decoded = pin && decodeDigipin(pin)
  if (pin && decoded) return { kind: 'digipin', digipin: pin, point: decoded }
  const point = parseCoordinates(q)
  if (point) return { kind: 'coordinates', point }
  return { kind: 'place', query: q }
}

export { isInDigipinArea }

export function googleMapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
}
export function appleMapsUrl(lat: number, lng: number): string {
  return `https://maps.apple.com/?ll=${lat},${lng}&q=Location`
}
export function osmUrl(lat: number, lng: number): string {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=19/${lat}/${lng}`
}
