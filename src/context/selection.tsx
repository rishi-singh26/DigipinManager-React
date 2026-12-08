import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { AppleMapHandle } from '@/components/apple-map'
import { encodeDigipin } from '@/lib/digipin'
import { isAbortError, reverseGeocode } from '@/lib/geocoding'
import { flyTo, panIntoView } from '@/lib/map-camera'
import { HALF_FRACTION } from '@/lib/sheet-math'
import { useToast } from './toast'
import { useSheet, type Reveal } from './sheet'

export type AddressStatus = 'loading' | 'ready' | 'unavailable'

export interface Selection {
  digipin: string
  latitude: number
  longitude: number
  address: string
  addressStatus: AddressStatus
}

export interface SelectOptions {
  /** Known address (saved pin): skips the network lookup. */
  address?: string
  /** Fly the map to the point. */
  flyTo?: boolean
  /** Ground distance in meters to show around the point when flying. */
  spanMeters?: number
  /** Mobile only: move the bottom sheet. 'half' also pans the point clear of the rising sheet. */
  reveal?: Reveal
}

interface SelectionState {
  selection: Selection | null
  /** Returns false (and shows a message) when the point is outside DIGIPIN's area. */
  select: (lat: number, lng: number, opts?: SelectOptions) => boolean
  clear: () => void
  setMap: (m: AppleMapHandle | null) => void
}

const SelectionContext = createContext<SelectionState | null>(null)
const GEOCODE_DEBOUNCE_MS = 400
const DETAIL_SPAN_METERS = 200
const SHEET_SETTLE_MS = 100

export function SelectionProvider({ children }: { children: ReactNode }) {
  const toast = useToast()
  const { reveal, mobile } = useSheet()
  const [selection, setSelection] = useState<Selection | null>(null)
  const mapRef = useRef<AppleMapHandle | null>(null)
  // A jump requested while MapKit is still loading, applied once the map exists.
  const pendingFly = useRef<[lat: number, lng: number, spanMeters: number] | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const panTimer = useRef<number | undefined>(undefined)
  const abort = useRef<AbortController | null>(null)

  const setMap = useCallback((handle: AppleMapHandle | null) => {
    mapRef.current = handle
    if (!handle) clearTimeout(panTimer.current) // never pan a destroyed map
    if (handle && pendingFly.current) {
      flyTo(handle.mapkit, handle.map, ...pendingFly.current)
      pendingFly.current = null
    }
  }, [])

  const cancelPending = useCallback(() => {
    clearTimeout(timer.current)
    abort.current?.abort()
    abort.current = null
  }, [])

  useEffect(() => cancelPending, [cancelPending])
  useEffect(() => () => clearTimeout(panTimer.current), [])

  const select = useCallback<SelectionState['select']>(
    (latitude, longitude, opts = {}) => {
      const digipin = encodeDigipin(latitude, longitude)
      if (!digipin) {
        toast.show('That location is outside the area covered by DIGIPIN (India).', 'error')
        return false
      }
      cancelPending() // a newer selection invalidates any in-flight lookup: no stale address can land

      const known = opts.address
      setSelection({
        digipin,
        latitude,
        longitude,
        address: known ?? '',
        addressStatus: known ? 'ready' : 'loading',
      })

      reveal(opts.reveal)
      const handle = mapRef.current
      clearTimeout(panTimer.current)
      if (mobile && opts.reveal === 'half' && handle) {
        // Keep the point clear of the sheet. Wait for the sheet to report its new height as the map's padding:
        // with a tall pin card it covers more than HALF_FRACTION.
        panTimer.current = window.setTimeout(() => {
          const { mapkit, map } = handle
          if (!map.element) return
          const covered = Math.max(map.padding.bottom, Math.round(map.element.clientHeight * HALF_FRACTION))
          panIntoView(mapkit, map, latitude, longitude, { top: 64, right: 16, bottom: covered + 16, left: 16 })
        }, SHEET_SETTLE_MS)
      }
      if (opts.flyTo) {
        const span = opts.spanMeters ?? DETAIL_SPAN_METERS
        if (handle) flyTo(handle.mapkit, handle.map, latitude, longitude, span)
        else pendingFly.current = [latitude, longitude, span]
      }

      if (!known) {
        timer.current = window.setTimeout(() => {
          const ctrl = new AbortController()
          abort.current = ctrl
          reverseGeocode(latitude, longitude, ctrl.signal)
            .then((address) =>
              setSelection((cur) =>
                cur && cur.digipin === digipin ? { ...cur, address, addressStatus: address ? 'ready' : 'unavailable' } : cur,
              ),
            )
            .catch((e) => {
              if (isAbortError(e)) return
              setSelection((cur) => (cur && cur.digipin === digipin ? { ...cur, addressStatus: 'unavailable' } : cur))
            })
        }, GEOCODE_DEBOUNCE_MS)
      }
      return true
    },
    [cancelPending, toast, reveal, mobile],
  )

  const clear = useCallback(() => {
    cancelPending()
    setSelection(null)
  }, [cancelPending])

  const value = useMemo(() => ({ selection, select, clear, setMap }), [selection, select, clear, setMap])
  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSelection(): SelectionState {
  const ctx = useContext(SelectionContext)
  if (!ctx) throw new Error('useSelection must be used within SelectionProvider')
  return ctx
}
