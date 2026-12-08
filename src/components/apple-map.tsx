import { useCallback, useEffect, useRef, useState } from 'react'
import type { Map as AppleMapInstance, MapConstructorOptions, MapKit } from '@apple/mapkit-loader'
import { getMapKit, subscribeMapKitError } from '@/lib/mapkit'
import { cn } from '@/lib/cn'

export interface AppleMapMarker {
  id: string
  lat: number
  lng: number
  title?: string
  color?: string
  /** False makes the marker ignore taps. */
  enabled?: boolean
}

/** 'satellite' is imagery with roads and place names, which MapKit calls hybrid. */
export type AppleMapType = 'standard' | 'satellite'

export interface AppleMapProps {
  center: { lat: number; lng: number }
  /** Meters from the camera to the ground. */
  cameraDistance?: number
  markers?: AppleMapMarker[]
  /** Must give the map an explicit height. */
  className?: string
  colorScheme?: 'light' | 'dark'
  mapType?: AppleMapType
  /** Pixels covered at the bottom (e.g. by a sheet); MapKit keeps its controls and logo above them. */
  bottomInset?: number
  /** Read once, when the map is created. */
  options?: MapConstructorOptions
  onMapClick?: (lat: number, lng: number) => void
  onMarkerClick?: (id: string) => void
  /** Called with the instance once it exists, and with null just before it is destroyed. */
  onReady?: (instance: AppleMapHandle | null) => void
}

export interface AppleMapHandle {
  mapkit: MapKit
  map: AppleMapInstance
}

const NO_MARKERS: AppleMapMarker[] = []

export function AppleMap({
  center,
  cameraDistance = 2000,
  markers = NO_MARKERS,
  className = 'h-80 w-full',
  colorScheme = 'light',
  mapType = 'standard',
  bottomInset = 0,
  options,
  onMapClick,
  onMarkerClick,
  onReady,
}: AppleMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const handleRef = useRef<AppleMapHandle | null>(null)
  const [ready, setReady] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [authError, setAuthError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  // Latest callbacks and creation options, so that changing them never recreates the map.
  const latest = useRef({ options, onMapClick, onMarkerClick, onReady })
  useEffect(() => {
    latest.current = { options, onMapClick, onMarkerClick, onReady }
  })

  useEffect(() => subscribeMapKitError(setAuthError), [])

  useEffect(() => {
    let cancelled = false
    let map: AppleMapInstance | null = null
    getMapKit()
      .then((mapkit) => {
        if (cancelled || !containerRef.current) return // unmounted (or Strict Mode cleanup) while loading
        map = new mapkit.Map(containerRef.current, latest.current.options)
        map.addEventListener('single-tap', (e) => {
          const { pointOnPage } = e as Event & { pointOnPage: DOMPoint }
          const c = map!.convertPointOnPageToCoordinate(pointOnPage)
          latest.current.onMapClick?.(c.latitude, c.longitude)
        })
        handleRef.current = { mapkit, map }
        setReady(true)
      })
      .catch((error: unknown) => {
        console.warn(error)
        if (!cancelled) setLoadError(error instanceof Error ? error.message : 'Apple Maps failed to load.')
      })
    return () => {
      cancelled = true
      if (map) {
        latest.current.onReady?.(null)
        map.destroy()
        handleRef.current = null
        setReady(false)
      }
    }
  }, [attempt])

  // These run when the map first appears, so props changed during loading are applied too.
  useEffect(() => {
    if (!ready || !handleRef.current) return
    const { mapkit, map } = handleRef.current
    map.center = new mapkit.Coordinate(center.lat, center.lng)
  }, [ready, center.lat, center.lng])

  useEffect(() => {
    if (!ready || !handleRef.current) return
    const { map } = handleRef.current
    map.cameraDistance = cameraDistance
  }, [ready, cameraDistance])

  useEffect(() => {
    if (!ready || !handleRef.current) return
    const { mapkit, map } = handleRef.current
    map.colorScheme = colorScheme === 'dark' ? mapkit.ColorScheme.Dark : mapkit.ColorScheme.Light
  }, [ready, colorScheme])

  useEffect(() => {
    if (!ready || !handleRef.current) return
    const { mapkit, map } = handleRef.current
    map.mapType = mapType === 'satellite' ? mapkit.MapType.Hybrid : mapkit.MapType.Standard
  }, [ready, mapType])

  useEffect(() => {
    if (!ready || !handleRef.current) return
    const { mapkit, map } = handleRef.current
    map.padding = new mapkit.Padding(0, 0, bottomInset, 0)
  }, [ready, bottomInset])

  useEffect(() => {
    if (!ready || !handleRef.current) return
    const { mapkit, map } = handleRef.current
    const annotations = markers.map((m) => {
      const annotation = new mapkit.MarkerAnnotation(new mapkit.Coordinate(m.lat, m.lng), {
        title: m.title ?? '',
        titleVisibility: mapkit.FeatureVisibility.Hidden,
        color: m.color,
        enabled: m.enabled ?? true,
        calloutEnabled: false,
        animates: false,
        displayPriority: mapkit.AnnotationDisplayPriority.Required, // never hide a pin that overlaps another
      })
      annotation.addEventListener('select', () => latest.current.onMarkerClick?.(m.id))
      return annotation
    })
    map.addAnnotations(annotations)
    return () => {
      // After unmount the map is already destroyed, and its annotations with it.
      if (mapkit.maps.includes(map)) map.removeAnnotations(annotations)
    }
  }, [ready, markers])

  // Declared after the camera effects, so that whatever the owner does on ready is not overwritten by them.
  useEffect(() => {
    if (ready) latest.current.onReady?.(handleRef.current)
  }, [ready])

  const error = loadError ?? authError
  const retry = useCallback(() => {
    setLoadError(null)
    setAttempt((n) => n + 1)
  }, [])

  // A load that failed offline is retried as soon as the connection returns.
  useEffect(() => {
    if (!loadError) return
    window.addEventListener('online', retry)
    return () => window.removeEventListener('online', retry)
  }, [loadError, retry])

  return (
    <div className={cn('relative', className)}>
      <div ref={containerRef} className="apple-map size-full" />
      {error ? (
        <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-side p-6 text-center text-sm text-muted">
          <p className="m-0 max-w-sm">{error}</p>
          {/* MapKit cannot be reconfigured after it rejects, and an installed app has no reload button of its own. */}
          {import.meta.env.VITE_MAPKIT_TOKEN && (
            <button onClick={loadError ? retry : () => location.reload()} className="rounded-full bg-btn px-4 py-1.5 text-white hover:bg-btn-hover">
              {loadError ? 'Try again' : 'Reload'}
            </button>
          )}
        </div>
      ) : (
        !ready && (
          <div role="status" className="absolute inset-0 flex items-center justify-center bg-side text-sm text-muted">
            Loading map…
          </div>
        )
      )}
    </div>
  )
}
