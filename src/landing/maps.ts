import type { Map as AppleMapInstance, MapConstructorOptions, MapKit } from '@apple/mapkit-loader'
import { getMapKit, subscribeMapKitError } from '@/lib/mapkit'

/** Resolves when the element comes near the viewport, so unseen maps cost no MapKit quota. */
function nearViewport(el: Element) {
  return new Promise<void>((resolve) => {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        resolve()
      },
      { rootMargin: '300px' },
    )
    io.observe(el)
  })
}

function showError(el: HTMLElement, message: string | null) {
  let box = el.parentElement!.querySelector(':scope > .map-error')
  if (!message) return box?.remove()
  if (!box) {
    box = el.parentElement!.appendChild(document.createElement('div'))
    box.className = 'map-error'
    box.setAttribute('role', 'alert')
  }
  box.textContent = message
}

/** Creates an Apple map whose colour scheme follows the page theme (data-theme or system), unless forced dark. */
export async function createMap(
  el: HTMLElement,
  options: MapConstructorOptions,
  { alwaysDark = false } = {},
): Promise<{ mapkit: MapKit; map: AppleMapInstance } | null> {
  await nearViewport(el)
  let mapkit: MapKit
  try {
    mapkit = await getMapKit()
  } catch (error) {
    console.warn(error)
    showError(el, 'The map is unavailable right now.')
    return null
  }
  const map = new mapkit.Map(el, { showsMapTypeControl: false, isRotationEnabled: false, ...options })
  subscribeMapKitError((message) => showError(el, message && 'The map is unavailable right now.'))

  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  const sync = () => {
    const t = document.documentElement.getAttribute('data-theme')
    const dark = alwaysDark || (t ? t === 'dark' : mq.matches)
    map.colorScheme = dark ? mapkit.ColorScheme.Dark : mapkit.ColorScheme.Light
  }
  sync()
  mq.addEventListener('change', sync)
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return { mapkit, map }
}
