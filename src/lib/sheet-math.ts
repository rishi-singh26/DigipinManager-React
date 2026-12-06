/** Pure geometry for the mobile bottom sheet, kept free of React/DOM so it can be unit-tested. */

export type Snap = 'peek' | 'half' | 'full'
export const SNAP_ORDER: readonly Snap[] = ['peek', 'half', 'full']

export const FULL_FRACTION = 0.9
export const HALF_FRACTION = 0.5
const PEEK_MAX_FRACTION = 0.4
const HALF_MIN_GAP = 96 // half is always at least this much taller than peek
const FLING_PROJECTION_MS = 200
const VELOCITY_WINDOW_MS = 100

export interface Geometry {
  /** Total sheet height (the full snap). */
  height: number
  /** Visible height at each snap. */
  visible: Record<Snap, number>
  /** translateY offset at each snap (0 = fully raised). */
  offset: Record<Snap, number>
}

export function computeGeometry(parentH: number, zoneH: number): Geometry {
  const height = Math.max(0, Math.round(parentH * FULL_FRACTION))
  const peek = Math.min(Math.max(zoneH, 0), parentH * PEEK_MAX_FRACTION, Math.max(height - 48, 0))
  const half = Math.min(Math.max(parentH * HALF_FRACTION, peek + HALF_MIN_GAP), Math.max(height - 24, peek))
  const visible = { peek, half, full: height }
  return {
    height,
    visible,
    offset: { peek: height - peek, half: height - half, full: 0 },
  }
}

/** Pixels/ms from recent pointer samples (positive = moving down). */
export function velocityFrom(samples: ReadonlyArray<{ t: number; y: number }>): number {
  const last = samples[samples.length - 1]
  if (!last) return 0
  const first = samples.find((s) => last.t - s.t <= VELOCITY_WINDOW_MS) ?? last
  const dt = last.t - first.t
  return dt > 0 ? (last.y - first.y) / dt : 0
}

/** Snap to release on: the offset nearest to where the drag would coast to. */
export function pickSnap(currentOffset: number, velocity: number, g: Geometry): Snap {
  const projected = Math.min(Math.max(currentOffset + velocity * FLING_PROJECTION_MS, 0), g.offset.peek)
  let best: Snap = 'peek'
  let bestDist = Infinity
  for (const s of SNAP_ORDER) {
    const d = Math.abs(projected - g.offset[s])
    if (d < bestDist) {
      best = s
      bestDist = d
    }
  }
  return best
}

/** Handle tap: expand step by step; from full go back one step. */
export function tapSnap(s: Snap): Snap {
  return s === 'peek' ? 'half' : s === 'half' ? 'full' : 'half'
}

export function stepSnap(s: Snap, dir: 'up' | 'down'): Snap {
  const i = SNAP_ORDER.indexOf(s) + (dir === 'up' ? 1 : -1)
  return SNAP_ORDER[Math.min(Math.max(i, 0), SNAP_ORDER.length - 1)]
}
