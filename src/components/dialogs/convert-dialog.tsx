import { useId, useMemo, useState, type ClipboardEvent, type FormEvent, type ReactNode } from 'react'
import { Copy, LoaderCircle, LocateFixed, TriangleAlert } from 'lucide-react'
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
        <label htmlFor={id} className="text-xs text-muted">
          {label}
        </label>
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </div>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

const inputCls =
  'h-11 w-full rounded-[10px] border-0 bg-fill px-3.5 text-base text-fg outline-none focus:shadow-[0_0_0_3px_var(--sel)] focus-visible:outline-none aria-[invalid=true]:shadow-[0_0_0_1px_var(--danger)]'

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

  const tab = (m: Mode, text: string) => (
    <button
      type="button"
      role="tab"
      id={`${uid}-tab-${m}`}
      aria-selected={mode === m}
      aria-controls={`${uid}-panel`}
      onClick={() => switchMode(m)}
      className={cn(
        'h-7 flex-1 whitespace-nowrap rounded-[7px] px-3 text-xs',
        mode === m && 'bg-card font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.15)]',
      )}
    >
      {text}
    </button>
  )

  const latErr = hasError(latCheck) ? latCheck.error : undefined
  const lngErr = hasError(lngCheck) ? lngCheck.error : undefined
  const empty = mode === 'coords' ? !lat && !lng : !pin
  const copyText = outcome.kind === 'ok' ? (mode === 'coords' ? outcome.digipin : formatCoords(outcome.latitude, outcome.longitude)) : ''

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div role="tablist" aria-label="Conversion direction" className="flex rounded-[9px] bg-fill p-0.5 text-fg">
        {tab('coords', 'To DIGIPIN')}
        {tab('pin', 'From DIGIPIN')}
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
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
              <button
                type="button"
                onClick={useMyLocation}
                disabled={locating}
                className="inline-flex items-center gap-1.5 text-accent hover:underline disabled:opacity-60"
              >
                {locating ? <LoaderCircle size={13} className="animate-spin" /> : <LocateFixed size={13} />}
                Use my location
              </button>
              <span className="text-muted">Tip: paste “lat, lng” into a box</span>
            </div>
            {locError && <p className="text-xs text-danger">{locError}</p>}
          </>
        ) : (
          <Field id={`${uid}-pin`} label="DIGIPIN" hint="10 characters">
            <input
              id={`${uid}-pin`}
              className={cn(inputCls, 'font-mono uppercase tracking-wider')}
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
          <div className="anim-fade flex items-center gap-3 rounded-xl bg-card px-3.5 py-3 shadow-ring">
            <div className="min-w-0 flex-1">
              <div className="text-xs text-muted">{mode === 'coords' ? 'DIGIPIN' : 'Cell centre'}</div>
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
            className="anim-fade flex items-start gap-2 rounded-xl bg-danger/10 px-3 py-2.5 text-[13px] leading-snug text-danger"
          >
            <TriangleAlert size={14} className="mt-px shrink-0" />
            {outcome.message}
          </div>
        )}
        {outcome.kind === 'idle' && empty && (
          <button type="button" onClick={fillExample} className="text-[13px] text-accent hover:underline">
            Try an example
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-2.5">
        <ModalClose asChild>
          <Button variant="secondary">Cancel</Button>
        </ModalClose>
        <Button variant="primary" type="submit" disabled={outcome.kind !== 'ok'}>
          {mode === 'coords' ? 'Convert' : 'Show on map'}
        </Button>
      </div>
    </form>
  )
}

export function ConvertDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Convert to DIGIPIN" className="w-[380px]">
      <ConvertForm onDone={() => onOpenChange(false)} />
    </Modal>
  )
}
