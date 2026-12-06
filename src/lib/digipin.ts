/**
 * DIGIPIN encoder / decoder (India Post 2025 grid).
 * Each of 10 levels splits the current box into a 4×4 grid and picks one cell.
 */

const DIGIPIN_GRID = [
  ['F', 'C', '9', '8'],
  ['J', '3', '2', '7'],
  ['K', '4', '5', '6'],
  ['L', 'M', 'P', 'T'],
] as const

const CHAR_POSITION = new Map<string, readonly [number, number]>()
DIGIPIN_GRID.forEach((row, r) => row.forEach((ch, c) => CHAR_POSITION.set(ch, [r, c])))

export interface LatLon {
  latitude: number
  longitude: number
}
export interface Bounds {
  minLat: number
  maxLat: number
  minLon: number
  maxLon: number
}

export const DIGIPIN_BOUNDS: Readonly<Bounds> = Object.freeze({ minLat: 2.5, maxLat: 38.5, minLon: 63.5, maxLon: 99.5 })

/** True when the coordinate lies inside the area DIGIPIN covers. */
export function isInDigipinArea(lat: number, lon: number): boolean {
  const b = DIGIPIN_BOUNDS
  return Number.isFinite(lat) && Number.isFinite(lon) && lat >= b.minLat && lat <= b.maxLat && lon >= b.minLon && lon <= b.maxLon
}

/** Encode lat/lon as `XXX-XXX-XXXX`, or `null` if outside the supported area. */
export function encodeDigipin(lat: number, lon: number): string | null {
  if (!isInDigipinArea(lat, lon)) return null
  lat = Number(lat.toFixed(6))
  lon = Number(lon.toFixed(6))

  let { minLat, maxLat, minLon, maxLon } = DIGIPIN_BOUNDS
  let pin = ''
  for (let level = 1; level <= 10; level++) {
    const latDiv = (maxLat - minLat) / 4
    const lonDiv = (maxLon - minLon) / 4
    const r = Math.min(Math.max(3 - Math.floor((lat - minLat) / latDiv), 0), 3)
    const c = Math.min(Math.max(Math.floor((lon - minLon) / lonDiv), 0), 3)
    pin += DIGIPIN_GRID[r][c]
    if (level === 3 || level === 6) pin += '-'
    maxLat = minLat + latDiv * (4 - r)
    minLat = minLat + latDiv * (3 - r)
    minLon = minLon + lonDiv * c
    maxLon = minLon + lonDiv
  }
  return pin
}

/** Normalise user input: trim, upper-case, drop hyphens/spaces. */
function clean(pin: string): string {
  return pin.toUpperCase().replace(/[\s-]/g, '')
}

/** True when `pin` is a syntactically valid 10-character DIGIPIN (hyphens optional). */
export function isValidDigipin(pin: string): boolean {
  const c = clean(pin)
  return c.length === 10 && [...c].every((ch) => CHAR_POSITION.has(ch))
}

/** Canonical `XXX-XXX-XXXX` form, or `null` if invalid. */
export function formatDigipin(pin: string): string | null {
  if (!isValidDigipin(pin)) return null
  const c = clean(pin)
  return `${c.slice(0, 3)}-${c.slice(3, 6)}-${c.slice(6)}`
}

/** Decode to the bounding box of the cell, or `null` if invalid. */
export function getDigipinBounds(pin: string): Bounds | null {
  if (!isValidDigipin(pin)) return null
  let { minLat, maxLat, minLon, maxLon } = DIGIPIN_BOUNDS
  for (const ch of clean(pin)) {
    const [r, c] = CHAR_POSITION.get(ch)!
    const latDiv = (maxLat - minLat) / 4
    const lonDiv = (maxLon - minLon) / 4
    const lat1 = maxLat - latDiv * (r + 1)
    const lat2 = maxLat - latDiv * r
    const lon1 = minLon + lonDiv * c
    const lon2 = minLon + lonDiv * (c + 1)
    minLat = lat1
    maxLat = lat2
    minLon = lon1
    maxLon = lon2
  }
  return { minLat, maxLat, minLon, maxLon }
}

/** Decode to the centre of the cell, or `null` if invalid. */
export function decodeDigipin(pin: string): LatLon | null {
  const b = getDigipinBounds(pin)
  if (!b) return null
  return {
    latitude: Number(((b.minLat + b.maxLat) / 2).toFixed(6)),
    longitude: Number(((b.minLon + b.maxLon) / 2).toFixed(6)),
  }
}
