import { useId, useMemo, useState, type ClipboardEvent, type FormEvent, type ReactNode } from 'react'
import { ArrowRight, Copy, Hash, LoaderCircle, LocateFixed, MapPin, TriangleAlert } from 'lucide-react'
import { Modal, ModalClose } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { useSelection } from '@/context/selection'
import { useClipboard } from '@/hooks/use-clipboard'
import { decodeDigipin, encodeDigipin, formatDigipin, isInDigipinArea } from '@/lib/digipin'
import { formatCoords, parseCoordinates } from '@/lib/geo'
import { cn } from '@/lib/cn'

type Mode = 'coords' | 'pin'

const EXAMPLE = { lat: '28.622788', lng: '77.213033', pin: '39J-49L-L8T4' }

type Outcome =
  | { kind: 'idle' }
  | { kind: 'error'; message: string }
  | { kind: 'ok'; digipin: string; latitude: number; longitude: number }

type FieldCheck = { value: number } | { error: string } | null

/** null = nothing typed yet. */
function checkCoord(text: string, limit: number, name: string): FieldCheck {
  const t = text.trim()
  if (!t) return null
  const n = Number(t)
  if (!Number.isFinite(n)) return { error: `${name} must be a number` }
  if (Math.abs(n) > limit) return { error: `${name} must be between −${limit} and ${limit}` }
  return { value: n }
}

const hasError = (c: FieldCheck): c is { error: string } => !!c && 'error' in c

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <label htmlFor={id} className="text-[9.5px] uppercase tracking-[0.1em] text-dim">
          {label}
        </label>
        {hint && <span className="text-[10.5px] text-dim">{hint}</span>}
      </div>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-[11.5px] text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

const inputCls =
  'h-10 w-full rounded-md border bg-bg px-3 text-[13px] text-fg outline-none transition-colors placeholder:text-dim focus:border-accent focus-visible:outline-none aria-[invalid=true]:border-danger'

function ConvertForm({ onDone }: { onDone: () => void }) {
  const { select } = useSelection()
  const copy = useClipboard()
  const uid = useId()
  const [mode, setMode] = useState<Mode>('coords')
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  const [pin, setPin] = useState('')
  const [locating, setLocating] = useState(false)
  const [locError, setLocError] = useState<string | null>(null)

  const latCheck = useMemo(() => checkCoord(lat, 90, 'Latitude'), [lat])
  const lngCheck = useMemo(() => checkCoord(lng, 180, 'Longitude'), [lng])

  const outcome = useMemo<Outcome>(() => {
    if (mode === 'coords') {
      // Per-field problems are shown next to the field itself.
      if (!latCheck || !lngCheck || hasError(latCheck) || hasError(lngCheck)) return { kind: 'idle' }
      const digipin = isInDigipinArea(latCheck.value, lngCheck.value) ? encodeDigipin(latCheck.value, lngCheck.value) : null
      if (!digipin) return { kind: 'error', message: 'These coordinates are outside the area covered by DIGIPIN (India).' }
      return { kind: 'ok', digipin, latitude: latCheck.value, longitude: lngCheck.value }
    }
    const raw = pin.trim()
    if (!raw) return { kind: 'idle' }
    const formatted = formatDigipin(raw)
    const point = formatted && decodeDigipin(formatted)
    if (!formatted || !point) {
      const len = raw.replace(/[\s-]/g, '').length
      return {
        kind: 'error',
        message: len < 10 ? `A DIGIPIN has 10 characters (${len} so far).` : 'Not a valid DIGIPIN. It uses only 2–9 and C J K L M P F T.',
      }
    }
    return { kind: 'ok', digipin: formatted, latitude: point.latitude, longitude: point.longitude }
  }, [mode, latCheck, lngCheck, pin])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (outcome.kind !== 'ok') return
    if (select(outcome.latitude, outcome.longitude, { flyTo: true, reveal: 'peek' })) onDone()
  }

  const switchMode = (m: Mode) => {
    setMode(m)
    setLocError(null)
  }

  /** Pasting "28.62, 77.22" into either field fills both. */
  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const p = parseCoordinates(e.clipboardData.getData('text'))
    if (!p) return
    e.preventDefault()
    setLat(String(p.latitude))
    setLng(String(p.longitude))
    setLocError(null)
  }

  const useMyLocation = () => {
    if (!('geolocation' in navigator)) return setLocError('Location is not available in this browser.')
    setLocating(true)
    setLocError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6))
        setLng(pos.coords.longitude.toFixed(6))
        setLocating(false)
      },
      (err) => {
        setLocating(false)
        setLocError(err.code === err.PERMISSION_DENIED ? 'Location permission was denied.' : 'Could not get your location.')
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const fillExample = () => {
    setLocError(null)
    if (mode === 'coords') {
      setLat(EXAMPLE.lat)
      setLng(EXAMPLE.lng)
    } else setPin(EXAMPLE.pin)
  }

  const tab = (m: Mode, Icon: typeof Hash, text: string) => (
    <button
      type="button"
      role="tab"
      id={`${uid}-tab-${m}`}
      aria-selected={mode === m}
      aria-controls={`${uid}-panel`}
      onClick={() => switchMode(m)}
      className={cn(
        'flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-sm px-2 py-2 text-[12px] font-medium transition-colors',
        mode === m ? 'bg-bg text-fg shadow-sm' : 'text-muted hover:text-fg',
      )}
    >
      <Icon size={14} className={mode === m ? 'text-accent' : undefined} />
      {text}
    </button>
  )

  const latErr = hasError(latCheck) ? latCheck.error : undefined
  const lngErr = hasError(lngCheck) ? lngCheck.error : undefined
  const empty = mode === 'coords' ? !lat && !lng : !pin
  const copyText = outcome.kind === 'ok' ? (mode === 'coords' ? outcome.digipin : formatCoords(outcome.latitude, outcome.longitude)) : ''

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div role="tablist" aria-label="Conversion direction" className="flex gap-1 rounded-md bg-bg3 p-1">
        {tab('coords', MapPin, 'To DIGIPIN')}
        {tab('pin', Hash, 'From DIGIPIN')}
      </div>

      <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${mode}`} className="space-y-3.5">
        {mode === 'coords' ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field id={`${uid}-lat`} label="Latitude" hint="°N" error={latErr}>
                <input
                  id={`${uid}-lat`}
                  className={inputCls}
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="28.620054"
                  value={lat}
                  autoFocus
                  aria-invalid={!!latErr}
                  aria-describedby={latErr ? `${uid}-lat-err` : undefined}
                  onPaste={onPaste}
                  onChange={(e) => setLat(e.target.value)}
                />
              </Field>
              <Field id={`${uid}-lng`} label="Longitude" hint="°E" error={lngErr}>
                <input
                  id={`${uid}-lng`}
                  className={inputCls}
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="77.225442"
                  value={lng}
                  aria-invalid={!!lngErr}
                  aria-describedby={lngErr ? `${uid}-lng-err` : undefined}
                  onPaste={onPaste}
                  onChange={(e) => setLng(e.target.value)}
                />
              </Field>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px]">
              <button
                type="button"
                onClick={useMyLocation}
                disabled={locating}
                className="inline-flex items-center gap-1.5 text-accent hover:text-accent-light disabled:opacity-60"
              >
                {locating ? <LoaderCircle size={13} className="animate-spin" /> : <LocateFixed size={13} />}
                Use my location
              </button>
              <span className="text-dim">Tip: paste “lat, lng” into a box</span>
            </div>
            {locError && <p className="text-[11.5px] text-danger">{locError}</p>}
          </>
        ) : (
          <Field id={`${uid}-pin`} label="DIGIPIN" hint="10 characters">
            <input
              id={`${uid}-pin`}
              className={cn(inputCls, 'font-mono text-[15px] uppercase tracking-wider')}
              placeholder="XXX-XXX-XXXX"
              value={pin}
              autoFocus
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              maxLength={14}
              aria-invalid={outcome.kind === 'error'}
              aria-describedby={outcome.kind === 'error' ? `${uid}-out` : undefined}
              onChange={(e) => setPin(e.target.value)}
            />
          </Field>
        )}
      </div>

      <div id={`${uid}-out`} aria-live="polite" className="min-h-[1.25rem]">
        {outcome.kind === 'ok' && (
          <div className="anim-fade flex items-center gap-3 rounded-lg border bg-bg px-3.5 py-3">
            <div className="min-w-0 flex-1">
              <div className="text-[9.5px] uppercase tracking-[0.1em] text-dim">{mode === 'coords' ? 'DIGIPIN' : 'Cell centre'}</div>
              <div
                className={cn(
                  'mt-0.5 break-all text-fg',
                  mode === 'coords' ? 'font-mono text-[18px] font-semibold tracking-wide' : 'text-[14px] font-medium',
                )}
              >
                {copyText}
              </div>
            </div>
            <Button
              variant="icon"
              title="Copy"
              aria-label={mode === 'coords' ? 'Copy DIGIPIN' : 'Copy coordinates'}
              onClick={() => copy(copyText, mode === 'coords' ? 'DIGIPIN copied' : 'Coordinates copied')}
            >
              <Copy size={15} />
            </Button>
          </div>
        )}
        {outcome.kind === 'error' && (
          <div
            role="alert"
            className="anim-fade flex items-start gap-2 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2.5 text-[12px] leading-snug text-danger"
          >
            <TriangleAlert size={14} className="mt-px shrink-0" />
            {outcome.message}
          </div>
        )}
        {outcome.kind === 'idle' && empty && (
          <button type="button" onClick={fillExample} className="text-[11.5px] text-accent hover:text-accent-light">
            Try an example
          </button>
        )}
      </div>

      <div className="flex justify-end gap-2.5 pt-1">
        <ModalClose asChild>
          <Button variant="secondary">Close</Button>
        </ModalClose>
        <Button variant="accent" type="submit" disabled={outcome.kind !== 'ok'} className="inline-flex items-center gap-1.5">
          Show on map <ArrowRight size={14} />
        </Button>
      </div>
    </form>
  )
}

export function ConvertDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Convert to DIGIPIN" width="max-w-[420px]">
      <p className="!mt-0 !mb-4 text-[12.5px] leading-normal">
        Turn a latitude and longitude into its DIGIPIN, or decode a DIGIPIN back to coordinates. Results appear as you type.
      </p>
      <ConvertForm onDone={() => onOpenChange(false)} />
    </Modal>
  )
}
