import './landing.css'
import L from 'leaflet'
import { encodeDigipin } from '@/lib/digipin'
import { createMap, dotIcon, pinIcon } from './maps'

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Reveal on scroll
const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add('in')
        io.unobserve(e.target)
      }
    }
  },
  { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
)
document.querySelectorAll('.rv').forEach((n) => io.observe(n))

// The hero window settles to full size as you scroll
const win = $('#win')
function onScroll() {
  const p = reduce ? 1 : Math.min(1, Math.max(0, window.scrollY / 420))
  win.style.setProperty('--s', (0.92 + 0.08 * p).toFixed(4))
}
addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true })
onScroll()

// Anatomy of a DIGIPIN: characters arrive one by one
const anatCode = $('#anatCode')
'39J-42C-92M5'.split('').forEach((ch, i) => {
  const s = document.createElement('span')
  s.textContent = ch
  s.style.setProperty('--i', String(i))
  if (ch === '-') s.className = 'd'
  anatCode.appendChild(s)
})

// Hero window: a real, non-interactive map with the same places as the sidebar rows.
const MOCK_PLACES: [number, number][] = [
  [28.612896, 77.229519], // India Gate
  [28.593292, 77.250731], // Humayun's Tomb
  [28.600234, 77.227264], // Khan Market
]
const MOCK_SELECTED: [number, number] = [28.620054, 77.225442] // the code shown in the selection card
const mockMap = createMap($('#mockMap'), {
  zoomControl: false,
  dragging: false,
  touchZoom: false,
  scrollWheelZoom: false,
  doubleClickZoom: false,
  boxZoom: false,
  keyboard: false,
})
mockMap.fitBounds(L.latLngBounds([...MOCK_PLACES, MOCK_SELECTED]), { padding: [60, 60], maxZoom: 15 })
MOCK_PLACES.forEach((p) => L.marker(p, { icon: dotIcon, interactive: false, keyboard: false }).addTo(mockMap))
L.marker(MOCK_SELECTED, { icon: pinIcon({ animated: !reduce }), interactive: false, keyboard: false }).addTo(mockMap)

// Live demo: clicking drops a pin and shows its DIGIPIN from the app's encoder. Always dark, like its section.
const dcode = $('#dcode')
const dcoord = $('#dcoord')
const demoMap = createMap(
  $('#dmap'),
  {
    center: MOCK_SELECTED,
    zoom: 14,
    zoomControl: false, // added top right below, clear of the hint
    scrollWheelZoom: false, // don't hijack page scrolling
    dragging: !L.Browser.mobile,
  },
  { alwaysDark: true },
)
L.control.zoom({ position: 'topright' }).addTo(demoMap)
const demoPin = L.marker(demoMap.getCenter(), { icon: pinIcon({ fill: '#2997ff', ink: '#1d1d1f' }), keyboard: false }).addTo(demoMap)
function place(ll: L.LatLng) {
  const { lat, lng } = demoMap.wrapLatLng(ll)
  demoPin.setLatLng(ll)
  dcode.textContent = encodeDigipin(lat, lng) ?? 'Outside India'
  dcoord.textContent = `${lat.toFixed(6)}, ${lng.toFixed(6)}`
}
demoMap.on('click', (e: L.LeafletMouseEvent) => place(e.latlng))
place(demoMap.getCenter())

const copyBtn = $('#dcopy')
copyBtn.addEventListener('click', () => {
  navigator.clipboard?.writeText(dcode.textContent ?? '').catch(() => {})
  copyBtn.textContent = 'Copied'
  setTimeout(() => (copyBtn.textContent = 'Copy code'), 1400)
})
