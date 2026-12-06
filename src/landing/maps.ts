import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Same OpenStreetMap setup as the app (src/components/map-view.tsx): no API key, dark mode via a CSS filter.
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

const PIN_SVG =
  '<svg width="26" height="26" viewBox="0 0 26 26" fill="none"><path d="M13 1C7.5 1 3 5.4 3 10.8C3 17.5 13 25 13 25C13 25 23 17.5 23 10.8C23 5.4 18.5 1 13 1Z" fill="var(--accent)" stroke="var(--bg)" stroke-width="1.5"/><circle cx="13" cy="10.5" r="3.6" fill="var(--bg)"/></svg>'

export const pinIcon = (animated = false) =>
  L.divIcon({
    className: 'dp-marker',
    html: `<div class="lm-pin${animated ? ' lm-anim' : ''}">${animated ? '<i class="lm-ring"></i>' : ''}${PIN_SVG}</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 25],
  })

export const dotIcon = L.divIcon({
  className: 'dp-marker',
  html: '<div class="lm-dot"></div>',
  iconSize: [10, 10],
  iconAnchor: [5, 5],
})

/** Creates a themed OSM map; the page's light/dark theme (data-theme or system) toggles the dark tile filter. */
export function createMap(el: HTMLElement, options: L.MapOptions) {
  const map = L.map(el, { attributionControl: false, ...options })
  L.tileLayer(TILE_URL, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(map)
  L.control.attribution({ prefix: false }).addTo(map)

  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  const sync = () => {
    const t = document.documentElement.getAttribute('data-theme')
    el.classList.toggle('map-dark', t ? t === 'dark' : mq.matches)
  }
  sync()
  mq.addEventListener('change', sync)
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  new ResizeObserver(() => map.invalidateSize({ animate: false })).observe(el)
  return map
}
