/**
 * Free geocoding via OpenStreetMap Nominatim (https://operations.osmfoundation.org/policies/nominatim/).
 * The policy allows ~1 request/second, so callers debounce, and results are cached here.
 */
const BASE = 'https://nominatim.openstreetmap.org'
const CACHE_LIMIT = 200

const reverseCache = new Map<string, string>()

function remember(key: string, value: string) {
  if (reverseCache.size >= CACHE_LIMIT) reverseCache.delete(reverseCache.keys().next().value as string)
  reverseCache.set(key, value)
}

/** Resolve an address for a coordinate. Resolves '' when nothing is known there; rejects on network errors. */
export async function reverseGeocode(lat: number, lng: number, signal?: AbortSignal): Promise<string> {
  const key = `${lat.toFixed(5)},${lng.toFixed(5)}`
  const hit = reverseCache.get(key)
  if (hit !== undefined) return hit

  const url = `${BASE}/reverse?format=jsonv2&zoom=18&lat=${lat}&lon=${lng}`
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`Geocoding failed (${res.status})`)
  const data = (await res.json()) as { display_name?: string; error?: string }
  const address = typeof data.display_name === 'string' ? data.display_name : ''
  remember(key, address)
  return address
}

export interface PlaceResult {
  latitude: number
  longitude: number
  label: string
}

/** Forward geocode a free-text place within India. Resolves null when nothing matches. */
export async function searchPlace(query: string, signal?: AbortSignal): Promise<PlaceResult | null> {
  const url = `${BASE}/search?format=jsonv2&limit=1&countrycodes=in&q=${encodeURIComponent(query)}`
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`Search failed (${res.status})`)
  const data = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>
  const first = data[0]
  if (!first) return null
  const latitude = Number(first.lat)
  const longitude = Number(first.lon)
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null
  return { latitude, longitude, label: first.display_name }
}

export function isAbortError(e: unknown): boolean {
  return e instanceof DOMException && e.name === 'AbortError'
}
