import { describe, expect, it } from 'vitest'
import { panDelta } from './map-camera'

const box = { x: 100, y: 50, width: 400, height: 600 }
const insets = { top: 64, right: 16, bottom: 300, left: 16 }

describe('panDelta', () => {
  it('does not move a point that is already visible', () => {
    expect(panDelta({ x: 300, y: 200 }, box, insets)).toEqual({ x: 0, y: 0 })
  })

  it('lifts a point out from under the sheet', () => {
    expect(panDelta({ x: 300, y: 500 }, box, insets)).toEqual({ x: 0, y: -150 })
  })

  it('pulls in a point beyond the top left corner', () => {
    expect(panDelta({ x: 90, y: 60 }, box, insets)).toEqual({ x: 26, y: 54 })
  })
})
