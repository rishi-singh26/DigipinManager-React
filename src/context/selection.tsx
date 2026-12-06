import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Map as LeafletMap } from 'leaflet'
import { encodeDigipin } from '@/lib/digipin'
import { isAbortError, reverseGeocode } from '@/lib/geocoding'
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
  zoom?: number
  /** Mobile only: move the bottom sheet. 'half' also pans the point clear of the rising sheet. */
  reveal?: Reveal
}

interface SelectionState {
  selection: Selection | null
  /** Returns false (and shows a message) when the point is outside DIGIPIN's area. */
  select: (lat: number, lng: number, opts?: SelectOptions) => boolean
  clear: () => void
  map: LeafletMap | null
  setMap: (m: LeafletMap | null) => void
}

const SelectionContext = createContext<SelectionState | null>(null)
const GEOCODE_DEBOUNCE_MS = 400
export const DETAIL_ZOOM = 19

export function SelectionProvider({ children }: { children: ReactNode }) {
  const toast = useToast()
  const { reveal, mobile } = useSheet()
  const [selection, setSelection] = useState<Selection | null>(null)
  const [map, setMap] = useState<LeafletMap | null>(null)
  const mapRef = useRef<LeafletMap | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const abort = useRef<AbortController | null>(null)

  useEffect(() => {
    mapRef.current = map
  }, [map])

  const cancelPending = useCallback(() => {
    clearTimeout(timer.current)
    abort.current?.abort()
    abort.current = null
  }, [])

  useEffect(() => cancelPending, [cancelPending])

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
      if (mobile && opts.reveal === 'half') {
        const m = mapRef.current
        // Keep the point in the part of the map the half-height sheet leaves visible.
        m?.panInside([latitude, longitude], {
          paddingTopLeft: [16, 64],
          paddingBottomRight: [16, Math.round(m.getSize().y * HALF_FRACTION) + 16],
        })
      }
      if (opts.flyTo) mapRef.current?.flyTo([latitude, longitude], opts.zoom ?? DETAIL_ZOOM, { duration: 0.8 })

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

  const value = useMemo(() => ({ selection, select, clear, map, setMap }), [selection, select, clear, map])
  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSelection(): SelectionState {
  const ctx = useContext(SelectionContext)
  if (!ctx) throw new Error('useSelection must be used within SelectionProvider')
  return ctx
}
