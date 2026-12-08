import type { Map as AppleMapInstance, MapKit } from '@apple/mapkit-loader'

const METERS_PER_DEGREE = 111_320

export interface Insets {
  top: number
  right: number
  bottom: number
  left: number
}

/** How far a point must move to sit inside the box minus its insets. Zero when it is already there. */
export function panDelta(
  point: { x: number; y: number },
  box: { x: number; y: number; width: number; height: number },
  insets: Insets,
): { x: number; y: number } {
  const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi)
  return {
    x: clamp(point.x, box.x + insets.left, box.x + box.width - insets.right) - point.x,
    y: clamp(point.y, box.y + insets.top, box.y + box.height - insets.bottom) - point.y,
  }
}

/** Animates to a point so that roughly `spanMeters` of ground is visible around it. */
export function flyTo(mapkit: MapKit, map: AppleMapInstance, lat: number, lng: number, spanMeters: number) {
  const delta = spanMeters / METERS_PER_DEGREE
  map.setRegionAnimated(
    new mapkit.CoordinateRegion(new mapkit.Coordinate(lat, lng), new mapkit.CoordinateSpan(delta, delta)),
    true,
  )
}

/** Pans just enough to bring a point into the unobstructed part of the map. */
export function panIntoView(mapkit: MapKit, map: AppleMapInstance, lat: number, lng: number, insets: Insets) {
  const el = map.element
  if (!el) return
  const rect = el.getBoundingClientRect()
  const box = { x: rect.left + window.scrollX, y: rect.top + window.scrollY, width: rect.width, height: rect.height }
  const delta = panDelta(map.convertCoordinateToPointOnPage(new mapkit.Coordinate(lat, lng)), box, insets)
  if (!delta.x && !delta.y) return
  const center = map.convertCoordinateToPointOnPage(map.center)
  map.setCenterAnimated(map.convertPointOnPageToCoordinate(new DOMPoint(center.x - delta.x, center.y - delta.y)), true)
}
