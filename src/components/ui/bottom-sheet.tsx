import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { computeGeometry, pickSnap, stepSnap, tapSnap, velocityFrom, type Snap } from '@/lib/sheet-math'
import { cn } from '@/lib/cn'

const DRAG_THRESHOLD_PX = 6
const MAX_SAMPLES = 8

interface DragSession {
  pointerId: number
  startY: number
  startOffset: number
  lastOffset: number
  samples: Array<{ t: number; y: number }>
}

interface Props {
  snap: Snap
  onSnapChange: (snap: Snap) => void
  /** Always-visible header area (below the drag handle). Sizes the "peek" snap. */
  peek: ReactNode
  /** Scrollable body, revealed by raising the sheet. */
  children: ReactNode
  /** Reports how far the sheet currently covers the map from below (capped at the half snap), for lifting map controls. */
  onLiftChange?: (px: number) => void
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi)

/**
 * A three-snap (peek / half / full) bottom sheet. Moves with `transform` for smoothness and is
 * dragged by its handle only, so the content scrolls natively without gesture conflicts.
 */
export function BottomSheet({ snap, onSnapChange, peek, children, onLiftChange }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const zoneRef = useRef<HTMLDivElement>(null)
  const safeRef = useRef<HTMLDivElement>(null)
  const [parentH, setParentH] = useState(0)
  const [zoneH, setZoneH] = useState(0)
  const [safeH, setSafeH] = useState(0)
  const [dragOffset, setDragOffset] = useState<number | null>(null)
  const session = useRef<DragSession | null>(null)
  const didDrag = useRef(false)

  // Measure the container, the peek zone and the bottom safe-area inset; re-measure on any resize
  // (rotation, URL bar, on-screen keyboard).
  useLayoutEffect(() => {
    const parent = rootRef.current?.parentElement
    const zone = zoneRef.current
    const safe = safeRef.current
    if (!parent || !zone || !safe) return
    const measure = () => {
      setParentH(parent.clientHeight)
      setZoneH(zone.offsetHeight)
      setSafeH(safe.offsetHeight)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(parent)
    ro.observe(zone)
    return () => ro.disconnect()
  }, [])

  const g = useMemo(() => computeGeometry(parentH, zoneH + safeH), [parentH, zoneH, safeH])

  const lift = Math.round(Math.min(g.visible[snap], g.visible.half))
  useEffect(() => {
    onLiftChange?.(lift)
  }, [lift, onLiftChange])
  useEffect(() => () => onLiftChange?.(0), [onLiftChange])

  const dragging = dragOffset !== null
  const offset = dragOffset ?? g.offset[snap]

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* synthetic or already-released pointer: dragging still works while the pointer stays over the handle */
    }
    didDrag.current = false
    const startOffset = g.offset[snap]
    session.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      startOffset,
      lastOffset: startOffset,
      samples: [{ t: e.timeStamp, y: e.clientY }],
    }
  }

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const s = session.current
    if (!s || s.pointerId !== e.pointerId) return
    const dy = e.clientY - s.startY
    if (!didDrag.current && Math.abs(dy) < DRAG_THRESHOLD_PX) return
    didDrag.current = true
    s.samples.push({ t: e.timeStamp, y: e.clientY })
    if (s.samples.length > MAX_SAMPLES) s.samples.shift()
    s.lastOffset = clamp(s.startOffset + dy, 0, g.offset.peek)
    setDragOffset(s.lastOffset)
  }

  // pointerup, pointercancel and lostpointercapture all land here; only the first one finds a session.
  const endDrag = () => {
    const s = session.current
    if (!s) return
    session.current = null
    if (!didDrag.current) return // a tap: handled by onClick
    setDragOffset(null)
    onSnapChange(pickSnap(s.lastOffset, velocityFrom(s.samples), g))
    // A drag may be followed by a synthetic click on some browsers; swallow it, then re-arm for keyboard use.
    window.setTimeout(() => {
      didDrag.current = false
    }, 50)
  }

  const onClick = () => {
    if (didDrag.current) return
    onSnapChange(tapSnap(snap))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      onSnapChange(stepSnap(snap, e.key === 'ArrowUp' ? 'up' : 'down'))
    }
  }

  const regionHeight = Math.max(0, (dragging ? g.height : g.visible[snap]) - zoneH - safeH)

  return (
    <div
      ref={rootRef}
      className={cn(
        'absolute inset-x-0 bottom-0 z-[1500] flex flex-col rounded-t-[18px] border-t bg-side shadow-[0_-8px_24px_rgba(0,0,0,0.18)]',
        !dragging && 'transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none',
      )}
      style={{ height: g.height, transform: `translateY(${offset}px)`, visibility: parentH > 0 ? 'visible' : 'hidden' }}
      role="region"
      aria-label="Digipin panel"
    >
      <div ref={safeRef} aria-hidden className="pointer-events-none invisible absolute h-0" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }} />
      <div ref={zoneRef} className="shrink-0">
        <button
          type="button"
          aria-label="Resize panel"
          aria-expanded={snap !== 'peek'}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onClick={onClick}
          onKeyDown={onKeyDown}
          className="flex h-8 w-full cursor-grab touch-none select-none items-center justify-center active:cursor-grabbing"
        >
          <span className="h-1 w-10 rounded-full bg-star-off" />
        </button>
        <div className="px-4 pb-3">{peek}</div>
      </div>
      <div
        inert={snap === 'peek'}
        className="overflow-y-auto overscroll-contain px-4"
        style={{ height: regionHeight }}
      >
        <div className="flex flex-col gap-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  )
}
