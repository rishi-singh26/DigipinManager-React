import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/fraunces/opsz-italic.css'
import './landing.css'
import L from 'leaflet'
import { encodeDigipin } from '@/lib/digipin'
import { createMap, dotIcon, pinIcon } from './maps'

const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s)!
const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => Array.from(c.querySelectorAll<T>(s))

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
$$('.rv,.step').forEach((n) => io.observe(n))

// Count-up stats
function count(n: HTMLElement) {
  const target = parseInt(n.dataset.count ?? '0', 10)
  if (n.dataset.text) {
    n.textContent = n.dataset.text
    return
  }
  if (reduce) {
    n.textContent = String(target)
    return
  }
  const start = performance.now()
  const step = (now: number) => {
    const p = Math.min(1, (now - start) / 1200)
    n.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))))
    if (p < 1) requestAnimationFrame(step)
  }
  step(start)
}
const cio = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        count(e.target as HTMLElement)
        cio.unobserve(e.target)
      }
    }
  },
  { threshold: 0.6 },
)
$$('[data-count]').forEach((n) => cio.observe(n))

// Nav, progress bar, parallax, step line, final glow
const nav = $('#nav')
const prog = $('#progress')
const hero = $('.hero')
const mock = $('#mock')
const steps = $('#steps')
const fin = $('.final')
function onScroll() {
  const y = window.scrollY
  const h = document.documentElement.scrollHeight - innerHeight
  nav.classList.toggle('stuck', y > 20)
  prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`
  if (reduce) {
    steps.style.setProperty('--p', '1')
    return
  }
  hero.style.setProperty('--py', `${y * 0.25}px`)
  const p = Math.min(1, y / 500)
  mock.style.setProperty('--rx', `${8 - 8 * p}deg`)
  mock.style.setProperty('--my', `${-y * 0.06}px`)
  const r = steps.getBoundingClientRect()
  steps.style.setProperty('--p', String(Math.max(0, Math.min(1, (innerHeight * 0.75 - r.top) / (r.height + 100)))))
  const fr = fin.getBoundingClientRect()
  fin.style.setProperty('--sc', String(0.7 + 0.5 * Math.max(0, Math.min(1, (innerHeight - fr.top) / (innerHeight + fr.height)))))
}
addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true })
onScroll()

// Feature card spotlight
$$('.fcard').forEach((c) =>
  c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect()
    c.style.setProperty('--mx', `${e.clientX - r.left}px`)
    c.style.setProperty('--my', `${e.clientY - r.top}px`)
  }),
)

// Anatomy of a DIGIPIN
const example = '39J-42C-92M5'
const symbols = '23456789CJKLMPFT'
const anatCode = $('#anatCode')
const palette = $('#palette')
example.split('').forEach((ch, i) => {
  const s = document.createElement('span')
  s.textContent = ch
  s.style.setProperty('--i', String(i))
  if (ch === '-') s.className = 'dash'
  anatCode.appendChild(s)
})
symbols.split('').forEach((ch) => {
  const b = document.createElement('b')
  b.textContent = ch
  if (example.includes(ch)) b.dataset.u = '1'
  palette.appendChild(b)
})
new IntersectionObserver(
  (entries, o) => {
    if (!entries[0].isIntersecting) return
    setTimeout(() => $$('b[data-u]', palette).forEach((b, i) => setTimeout(() => b.classList.add('hit'), i * 90)), 700)
    o.disconnect()
  },
  { threshold: 0.5 },
).observe($('#anat'))

// Hero mockup: a real, non-interactive map with the same places as the sidebar rows.
const MOCK_PLACES: [number, number][] = [
  [28.612896, 77.229519], // India Gate
  [28.593292, 77.250731], // Humayun's Tomb
  [28.600234, 77.227264], // Khan Market
]
const MOCK_SELECTED: [number, number] = [28.620054, 77.225442] // the code shown in the mockup's selection card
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
L.marker(MOCK_SELECTED, { icon: pinIcon(!reduce), interactive: false, keyboard: false }).addTo(mockMap)

// Live demo: a real map; clicking drops a pin and shows its DIGIPIN from the app's encoder.
const dmap = $('#dmap')
const dcode = $('#dcode')
const dcoord = $('#dcoord')
const demoMap = createMap(dmap, {
  center: [28.612896, 77.229519],
  zoom: 14,
  scrollWheelZoom: false, // don't hijack page scrolling
  dragging: !L.Browser.mobile,
})
const demoPin = L.marker(demoMap.getCenter(), { icon: pinIcon(), keyboard: false }).addTo(demoMap)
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
  copyBtn.textContent = 'Copied ✓'
  setTimeout(() => (copyBtn.textContent = 'Copy code'), 1400)
})
