import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { Map as MapIcon, Maximize, Minimize, Satellite } from 'lucide-react'
import { AppleMap, type AppleMapMarker } from '@/components/apple-map'
import { useTheme } from '@/context/theme'
import { usePins } from '@/context/pins'
import { useSelection } from '@/context/selection'
import { useMapType } from '@/hooks/use-map-type'

// Area around India Gate, as in the original app.
const CENTER = { lat: 28.612896, lng: 77.229519 }
const INITIAL_CAMERA_DISTANCE = 5_000

// Flat, north-up map with only the zoom control, which is all the app needs.
const MAP_OPTIONS = { showsMapTypeControl: false, isRotationEnabled: false }

const SELECTED_ID = 'selected'

const CONTROL_CLASS = 'backdrop-glass flex size-9 items-center justify-center rounded-full bg-glass text-muted shadow-ring hover:text-fg'

function FullscreenButton() {
  const [full, setFull] = useState(() => !!document.fullscreenElement)
  useEffect(() => {
    const onChange = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  if (!document.fullscreenEnabled) return null
  const toggle = () => {
    const op = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
    op.catch(() => {})
  }
  const Icon = full ? Minimize : Maximize
  return (
    <button
      onClick={toggle}
      title={full ? 'Exit fullscreen' : 'Fullscreen'}
      aria-label={full ? 'Exit fullscreen' : 'Fullscreen'}
      className={CONTROL_CLASS}
    >
      <Icon size={14} />
    </button>
  )
}

function MapView({ bottomInset }: { bottomInset: number }) {
  const { isDark } = useTheme()
  const { pins } = usePins()
  const { selection, select, setMap } = useSelection()
  const [mapType, setMapType] = useMapType()
  const satellite = mapType === 'satellite'
  const MapTypeIcon = satellite ? MapIcon : Satellite
  const mapTypeLabel = satellite ? 'Show standard map' : 'Show satellite map'
  const latitude = selection?.latitude
  const longitude = selection?.longitude

  const markers = useMemo(() => {
    const list: AppleMapMarker[] = pins.map((p) => ({
      id: p.id,
      lat: p.latitude,
      lng: p.longitude,
      title: p.id,
      color: '#8e8e93',
    }))
    if (latitude !== undefined && longitude !== undefined) {
      list.push({ id: SELECTED_ID, lat: latitude, lng: longitude, title: 'Selected location', color: '#0071e3', enabled: false })
    }
    return list
  }, [pins, latitude, longitude])

  const onMapClick = useCallback((lat: number, lng: number) => select(lat, lng, { reveal: 'half' }), [select])
  const onMarkerClick = useCallback(
    (id: string) => {
      const p = pins.find((pin) => pin.id === id)
      if (p) select(p.latitude, p.longitude, { address: p.address || undefined, reveal: 'half' })
    },
    [pins, select],
  )

  return (
    <div className="relative size-full">
      <AppleMap
        className="size-full"
        center={CENTER}
        cameraDistance={INITIAL_CAMERA_DISTANCE}
        markers={markers}
        colorScheme={isDark ? 'dark' : 'light'}
        mapType={mapType}
        bottomInset={bottomInset}
        options={MAP_OPTIONS}
        onMapClick={onMapClick}
        onMarkerClick={onMarkerClick}
        onReady={setMap}
      />
      <div className="backdrop-glass pointer-events-none absolute left-4 top-4 z-[1000] rounded-full bg-glass px-3.5 py-2 text-[13px] text-muted shadow-ring">
        Click anywhere to drop a pin
      </div>
      <div className="absolute right-4 top-3 z-[1000] flex gap-2">
        <button onClick={() => setMapType(satellite ? 'standard' : 'satellite')} title={mapTypeLabel} aria-label={mapTypeLabel} className={CONTROL_CLASS}>
          <MapTypeIcon size={14} />
        </button>
        <FullscreenButton />
      </div>
    </div>
  )
}

export default memo(MapView)
