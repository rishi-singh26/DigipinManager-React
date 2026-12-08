import { memo, useEffect, useState } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, TileLayer, ZoomControl, useMap, useMapEvents } from 'react-leaflet'
import { Maximize, Minimize } from 'lucide-react'
import { useTheme } from '@/context/theme'
import { usePins } from '@/context/pins'
import { useSelection } from '@/context/selection'

// Area around India Gate, as in the original app.
const CENTER: [number, number] = [28.612896, 77.229519]
const INITIAL_ZOOM = 14
const MAX_ZOOM = 19

// OpenStreetMap tiles need no key. Dark mode darkens them with a CSS filter (see .map-dark in index.css),
// because the common free dark basemaps (CARTO etc.) now require API keys.
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

// Leaflet's bundled marker images do not resolve under Vite, so markers are inline-SVG divIcons.
const savedIcon = L.divIcon({
  className: 'dp-marker',
  html: '<div style="width:10px;height:10px;border-radius:50%;background:var(--accent);box-sizing:border-box;border:2px solid var(--bg);box-shadow:0 0 0 1px var(--line)"></div>',
  iconSize: [10, 10],
  iconAnchor: [5, 5],
})
const selectedIcon = L.divIcon({
  className: 'dp-marker',
  html: '<svg width="30" height="30" viewBox="0 0 26 26" fill="none" style="display:block;filter:drop-shadow(0 3px 5px rgba(0,0,0,.25))"><path d="M13 1C7.5 1 3 5.4 3 10.8C3 17.5 13 25 13 25C13 25 23 17.5 23 10.8C23 5.4 18.5 1 13 1Z" fill="#0071e3" stroke="#fff" stroke-width="1.5"/><circle cx="13" cy="10.5" r="3.6" fill="#fff"/></svg>',
  iconSize: [30, 30],
  iconAnchor: [15, 29],
})

function MapEvents() {
  const { select } = useSelection()
  useMapEvents({
    click(e) {
      const { lat, lng } = e.target.wrapLatLng(e.latlng) // panning past the antimeridian can yield lng > 180
      select(lat, lng, { reveal: 'half' })
    },
  })
  return null
}

/** Shares the map instance with the rest of the app and keeps its size in sync with its container. */
function MapBridge() {
  const map = useMap()
  const { setMap } = useSelection()

  useEffect(() => {
    setMap(map)
    return () => setMap(null)
  }, [map, setMap])

  useEffect(() => {
    const el = map.getContainer()
    const ro = new ResizeObserver(() => map.invalidateSize({ animate: false }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [map])
  return null
}

function Markers() {
  const { pins } = usePins()
  const { selection, select } = useSelection()
  return (
    <>
      {pins.map((p) => (
        <Marker
          key={p.id}
          position={[p.latitude, p.longitude]}
          icon={savedIcon}
          title={p.id}
          eventHandlers={{ click: () => select(p.latitude, p.longitude, { address: p.address || undefined, reveal: 'half' }) }}
        />
      ))}
      {selection && (
        <Marker position={[selection.latitude, selection.longitude]} icon={selectedIcon} interactive={false} zIndexOffset={1000} />
      )}
    </>
  )
}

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
      className="backdrop-glass absolute right-4 top-3 z-[1000] flex size-9 items-center justify-center rounded-full bg-glass text-muted shadow-ring hover:text-fg"
    >
      <Icon size={14} />
    </button>
  )
}

function MapView() {
  const { isDark } = useTheme()
  return (
    <div className={`relative size-full${isDark ? ' map-dark' : ''}`}>
      <MapContainer center={CENTER} zoom={INITIAL_ZOOM} maxZoom={MAX_ZOOM} zoomControl={false} worldCopyJump className="size-full">
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} maxZoom={MAX_ZOOM} maxNativeZoom={19} />
        <ZoomControl position="bottomright" />
        <MapBridge />
        <MapEvents />
        <Markers />
      </MapContainer>
      <div className="backdrop-glass pointer-events-none absolute left-4 top-4 z-[1000] rounded-full bg-glass px-3.5 py-2 text-[13px] text-muted shadow-ring">
        Click anywhere to drop a pin
      </div>
      <FullscreenButton />
    </div>
  )
}

export default memo(MapView)
