import { load, type ConfigurationErrorStatus, type MapKit } from '@apple/mapkit-loader'

let promise: Promise<MapKit> | null = null

type ErrorListener = (message: string | null) => void
const listeners = new Set<ErrorListener>()
let configurationError: string | null = null
let watched: MapKit | null = null

function describe(status: ConfigurationErrorStatus): string {
  switch (status) {
    case 'Unauthorized':
      return 'Apple Maps rejected the token. Check that it is valid, has not expired and allows this domain.'
    case 'Too Many Requests':
      return 'Apple Maps has reached its daily usage limit. Please try again later.'
    case 'Network Error':
    case 'Timeout':
      return 'Apple Maps could not be reached. Check your connection and reload.'
    default:
      return `Apple Maps could not start (${status}).`
  }
}

function publish(message: string | null) {
  configurationError = message
  listeners.forEach((listener) => listener(message))
}

/** Token problems are reported by events on `mapkit`, not by the loader's promise. */
function watch(mapkit: MapKit | undefined) {
  if (!mapkit || watched === mapkit) return
  watched = mapkit
  mapkit.addEventListener('error', (e) => publish(describe((e as Event & { status: ConfigurationErrorStatus }).status)))
  mapkit.addEventListener('configuration-change', () => publish(null))
}

/** Calls the listener with the current configuration error, then on every change. Returns an unsubscribe function. */
export function subscribeMapKitError(listener: ErrorListener): () => void {
  listeners.add(listener)
  listener(configurationError)
  return () => {
    listeners.delete(listener)
  }
}

// Set by the MapKit script; the loader's types do not declare it.
const globalMapKit = () => (window as Window & { mapkit?: MapKit }).mapkit

// The loader (1.0.0) tags its script with this callback name and reuses the tag if it finds one.
const loaderScript = () => document.head.querySelector<HTMLScriptElement>('script[data-callback="initMapKitLoaderV2"]')

/** Loads MapKit JS once and shares the promise. A failed load can be retried. */
export function getMapKit(): Promise<MapKit> {
  const token = import.meta.env.VITE_MAPKIT_TOKEN
  if (!token) return Promise.reject(new Error('MapKit token is missing. Set VITE_MAPKIT_TOKEN and restart or rebuild.'))

  if (!promise) {
    promise = load({ token, language: 'en-US', libraries: ['map', 'annotations'] })
      .then((mapkit) => {
        watch(mapkit)
        return mapkit
      })
      .catch((error: unknown) => {
        promise = null
        // A script tag that failed never fires again, so a retry needs a fresh one.
        if (!globalMapKit()) loaderScript()?.remove()
        throw error
      })
    // Listen as soon as the script runs, so an early token rejection is not missed.
    loaderScript()?.addEventListener('load', () => watch(globalMapKit()), { once: true })
  }
  return promise
}
