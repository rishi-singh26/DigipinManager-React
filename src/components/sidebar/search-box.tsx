import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Loader2, Search, X } from 'lucide-react'
import { classifySearch } from '@/lib/geo'
import { isAbortError, searchPlace } from '@/lib/geocoding'
import { useSelection } from '@/context/selection'
import { useToast } from '@/context/toast'
import { useSheet } from '@/context/sheet'

interface Props {
  value: string
  onChange: (v: string) => void
  /** Fired when the input gains focus (the mobile sheet rises so the field clears the keyboard). */
  onFocus?: () => void
}

/**
 * Typing filters saved pins. Enter navigates: a DIGIPIN or "lat, lng" jumps directly,
 * anything else is looked up as a place name (OpenStreetMap Nominatim).
 */
export function SearchBox({ value, onChange, onFocus }: Props) {
  const { select } = useSelection()
  const toast = useToast()
  const { mobile } = useSheet()
  const [busy, setBusy] = useState(false)
  const abort = useRef<AbortController | null>(null)
  const intent = useMemo(() => classifySearch(value), [value])

  useEffect(() => () => abort.current?.abort(), [])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    abort.current?.abort()
    if (intent.kind === 'empty') return
    if (mobile) (document.activeElement as HTMLElement | null)?.blur() // dismiss the on-screen keyboard

    if (intent.kind === 'digipin' || intent.kind === 'coordinates') {
      const { latitude, longitude } = intent.point
      select(latitude, longitude, { flyTo: true, reveal: 'peek' })
      return
    }
    if (intent.kind !== 'place') return

    const ctrl = new AbortController()
    abort.current = ctrl
    setBusy(true)
    try {
      const place = await searchPlace(intent.query, ctrl.signal)
      if (!place) toast.show(`No place found for “${intent.query}” in India`, 'error')
      else select(place.latitude, place.longitude, { flyTo: true, zoom: 17, address: place.label, reveal: 'peek' })
    } catch (err) {
      if (!isAbortError(err)) toast.show('Place search failed. Check your connection and try again.', 'error')
    } finally {
      if (abort.current === ctrl) setBusy(false)
    }
  }

  const hint =
    intent.kind === 'digipin'
      ? `Press Enter to go to ${intent.digipin}`
      : intent.kind === 'coordinates'
        ? 'Press Enter to go to these coordinates'
        : intent.kind === 'place'
          ? 'Press Enter to search places in India'
          : null

  return (
    <form onSubmit={submit} role="search">
      <div className="relative">
        <label htmlFor="search" className="sr-only">
          Search digipin
        </label>
        <Search size={14} className="pointer-events-none absolute left-[11px] top-1/2 -translate-y-1/2 text-dim" />
        <input
          id="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={onFocus}
          placeholder="Search digipin, coordinates or place…"
          autoComplete="off"
          spellCheck={false}
          className="h-9 w-full rounded-md border bg-bg2 pl-[34px] pr-8 text-[12.5px] text-fg outline-none transition-colors focus:border-accent focus-visible:outline-none"
        />
        {busy ? (
          <Loader2 size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 animate-spin text-dim" aria-label="Searching" />
        ) : (
          value && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onChange('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xs p-0.5 text-dim hover:text-fg"
            >
              <X size={14} />
            </button>
          )
        )}
      </div>
      {hint && <p className="mt-1.5 px-1 text-[10.5px] text-dim">{hint}</p>}
    </form>
  )
}
