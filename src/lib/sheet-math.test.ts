import { describe, expect, it } from 'vitest'
import { computeGeometry, pickSnap, stepSnap, tapSnap, velocityFrom } from './sheet-math'

describe('computeGeometry', () => {
  it.each([[844, 200], [600, 220], [400, 300], [320, 90], [700, 0], [200, 150]])('keeps peek < half < full (%i, %i)', (p, z) => {
    const g = computeGeometry(p, z)
    expect(g.visible.peek).toBeLessThan(g.visible.half)
    expect(g.visible.half).toBeLessThan(g.visible.full)
    expect(g.offset.full).toBe(0)
    expect(g.offset.peek).toBeGreaterThan(g.offset.half)
    expect(g.offset.peek).toBe(g.height - g.visible.peek)
  })
  it('clamps an oversized peek zone to 40% of the parent', () => {
    expect(computeGeometry(800, 700).visible.peek).toBe(320)
  })
  it('half is 50% of the parent when there is room', () => {
    expect(computeGeometry(800, 200).visible.half).toBe(400)
  })
  it('handles an unmeasured parent', () => {
    const g = computeGeometry(0, 0)
    expect(g.height).toBe(0)
    expect(Object.values(g.offset).every(Number.isFinite)).toBe(true)
  })
})

describe('pickSnap', () => {
  const g = computeGeometry(800, 200) // offsets: peek 520, half 320, full 0
  it('slow drag lands on the nearest snap', () => {
    expect(pickSnap(500, 0, g)).toBe('peek')
    expect(pickSnap(350, 0, g)).toBe('half')
    expect(pickSnap(120, 0, g)).toBe('full')
  })
  it('an upward fling goes further up, a downward fling further down', () => {
    expect(pickSnap(500, -1.5, g)).toBe('half')
    expect(pickSnap(330, -1.5, g)).toBe('full')
    expect(pickSnap(330, 1.5, g)).toBe('peek')
  })
  it('never overshoots the ends', () => {
    expect(pickSnap(10, -9, g)).toBe('full')
    expect(pickSnap(510, 9, g)).toBe('peek')
  })
})

describe('velocityFrom / taps', () => {
  it('computes recent velocity and ignores stale samples', () => {
    expect(velocityFrom([])).toBe(0)
    expect(velocityFrom([{ t: 0, y: 0 }])).toBe(0)
    expect(velocityFrom([{ t: 0, y: 0 }, { t: 1000, y: 500 }, { t: 1050, y: 550 }])).toBe(1)
  })
  it('tap cycles and keyboard steps clamp', () => {
    expect(tapSnap('peek')).toBe('half')
    expect(tapSnap('half')).toBe('full')
    expect(tapSnap('full')).toBe('half')
    expect(stepSnap('full', 'up')).toBe('full')
    expect(stepSnap('peek', 'down')).toBe('peek')
    expect(stepSnap('half', 'down')).toBe('peek')
  })
})
