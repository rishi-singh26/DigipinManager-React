import './landing.css'
import { encodeDigipin } from '@/lib/digipin'
import { createMap } from './maps'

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
createMap($('#mockMap'), { isScrollEnabled: false, isZoomEnabled: false, showsZoomControl: false }).then((handle) => {
  if (!handle) return
  const { mapkit, map } = handle
  const marker = ([lat, lng]: [number, number], color: string, animates = false) =>
    new mapkit.MarkerAnnotation(new mapkit.Coordinate(lat, lng), {
      color,
      animates,
      enabled: false,
      displayPriority: mapkit.AnnotationDisplayPriority.Required,
    })
  map.showItems(
    [...MOCK_PLACES.map((p) => marker(p, '#8e8e93')), marker(MOCK_SELECTED, '#0071e3', !reduce)],
    { animate: false, padding: new mapkit.Padding(60, 60, 40, 60) },
  )
})

// Live demo: clicking drops a pin and shows its DIGIPIN from the app's encoder. Always dark, like its section.
const dcode = $('#dcode')
const dcoord = $('#dcoord')
function showCode(lat: number, lng: number) {
  dcode.textContent = encodeDigipin(lat, lng) ?? 'Outside India'
  dcoord.textContent = `${lat.toFixed(6)}, ${lng.toFixed(6)}`
}
showCode(...MOCK_SELECTED) // the panel works even before (or without) the map

const demo = $('#dmapCanvas')
// Don't hijack page scrolling: keep wheel events from reaching the map (pinch, sent as ctrl+wheel, still zooms).
demo.addEventListener('wheel', (e) => !e.ctrlKey && e.stopPropagation(), { capture: true })
createMap(
  demo,
  { isScrollEnabled: !window.matchMedia('(pointer: coarse)').matches }, // touch swipes should scroll the page
  { alwaysDark: true },
).then((handle) => {
  if (!handle) return
  const { mapkit, map } = handle
  const start = new mapkit.Coordinate(...MOCK_SELECTED)
  map.center = start
  map.cameraDistance = 3_500
  const pin = new mapkit.MarkerAnnotation(start, { color: '#2997ff', enabled: false })
  map.addAnnotation(pin)
  map.addEventListener('single-tap', (e) => {
    const c = map.convertPointOnPageToCoordinate((e as Event & { pointOnPage: DOMPoint }).pointOnPage)
    pin.coordinate = c
    showCode(c.latitude, c.longitude)
  })
})

const copyBtn = $('#dcopy')
copyBtn.addEventListener('click', () => {
  navigator.clipboard?.writeText(dcode.textContent ?? '').catch(() => {})
  copyBtn.textContent = 'Copied'
  setTimeout(() => (copyBtn.textContent = 'Copy code'), 1400)
})
