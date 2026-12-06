import { describe, expect, it } from 'vitest'
import { decodeDigipin, encodeDigipin, formatDigipin, getDigipinBounds, isValidDigipin } from './digipin'
import { classifySearch, parseCoordinates } from './geo'
import { parseImport } from './storage'
import { formatRelative } from './date'

describe('digipin', () => {
  it('matches the India Post reference example', () => {
    expect(encodeDigipin(28.622788, 77.213033)).toBe('39J-49L-L8T4')
  })
  it('round-trips within the 4m cell', () => {
    for (const [lat, lon] of [[28.6129, 77.2295], [12.9716, 77.5946], [19.076, 72.8777], [8.0883, 77.5385]]) {
      const pin = encodeDigipin(lat, lon)!
      const b = getDigipinBounds(pin)!
      expect(lat).toBeGreaterThanOrEqual(b.minLat - 1e-6)
      expect(lat).toBeLessThanOrEqual(b.maxLat + 1e-6)
      expect(lon).toBeGreaterThanOrEqual(b.minLon - 1e-6)
      expect(lon).toBeLessThanOrEqual(b.maxLon + 1e-6)
      const c = decodeDigipin(pin)!
      expect(encodeDigipin(c.latitude, c.longitude)).toBe(pin)
    }
  })
  it('rejects out-of-area and non-finite input', () => {
    expect(encodeDigipin(0, 0)).toBeNull()
    expect(encodeDigipin(NaN, 77)).toBeNull()
    expect(encodeDigipin(60, 77)).toBeNull()
  })
  it('handles the extreme corners', () => {
    expect(encodeDigipin(38.5, 99.5)).not.toBeNull()
    expect(encodeDigipin(2.5, 63.5)).not.toBeNull()
  })
  it('validates and formats codes', () => {
    expect(formatDigipin('39j49lL8t4')).toBe('39J-49L-L8T4')
    expect(isValidDigipin('39J-49L-L8T')).toBe(false)
    expect(isValidDigipin('39J-49L-L8TA')).toBe(false)
    expect(decodeDigipin('nope')).toBeNull()
  })
})

describe('geo', () => {
  it('parses coordinate pairs', () => {
    expect(parseCoordinates('28.62, 77.22')).toEqual({ latitude: 28.62, longitude: 77.22 })
    expect(parseCoordinates('28.62 77.22')).toEqual({ latitude: 28.62, longitude: 77.22 })
    expect(parseCoordinates('-3.5;120')).toEqual({ latitude: -3.5, longitude: 120 })
    expect(parseCoordinates('91, 10')).toBeNull()
    expect(parseCoordinates('28.62')).toBeNull()
    expect(parseCoordinates('39J-49L-L8T4')).toBeNull()
  })
  it('classifies search text', () => {
    expect(classifySearch('  ').kind).toBe('empty')
    expect(classifySearch('39j49ll8t4').kind).toBe('digipin')
    expect(classifySearch('28.62,77.22').kind).toBe('coordinates')
    expect(classifySearch('India Gate').kind).toBe('place')
  })
})

describe('parseImport', () => {
  const good = { id: '39J-49L-L8T4', address: 'x', latitude: 28.62, longitude: 77.21, favourite: true, createdAt: '2025-01-01T00:00:00.000Z', updatedAt: '2025-01-02T00:00:00.000Z' }
  it('accepts arrays and {pins}', () => {
    expect(parseImport([good]).records).toHaveLength(1)
    expect(parseImport({ pins: [good] }).records[0].favourite).toBe(true)
  })
  it('skips bad entries and dedupes by newest', () => {
    const r = parseImport([good, { ...good, updatedAt: '2025-02-01T00:00:00.000Z', address: 'newer' }, { id: 'bad' }, 5, { ...good, id: '39J-49L-L8T5', deleted: true }])
    expect(r.records).toHaveLength(1)
    expect(r.records[0].address).toBe('newer')
    expect(r.skipped).toBe(3)
  })
  it('falls back to the cell centre when coordinates are missing', () => {
    const r = parseImport([{ id: '39j49ll8t4' }])
    expect(r.records[0].id).toBe('39J-49L-L8T4')
    expect(r.records[0].latitude).toBeCloseTo(28.6228, 3)
  })
  it('rejects the wrong shape', () => {
    expect(() => parseImport({ foo: 1 })).toThrow()
    expect(() => parseImport('x')).toThrow()
  })
})

describe('date', () => {
  it('formats relative days', () => {
    const now = new Date(2026, 5, 15, 12, 0)
    expect(formatRelative(new Date(2026, 5, 14, 9, 5), now)).toMatch(/^Yesterday, /)
    expect(formatRelative(new Date(2026, 2, 1, 9, 5), now)).toMatch(/^1st Mar, /)
    expect(formatRelative(new Date(2024, 2, 22, 9, 5), now)).toMatch(/^22nd Mar 2024, /)
    expect(formatRelative(new Date(2026, 5, 15, 9, 5), now)).not.toMatch(/Mar|Yesterday/)
  })
})
