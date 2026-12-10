// #887: a cardio set logged by its distance, the speed worked out from it, in km or miles.
import { describe, expect, it } from 'vitest'
import { distUnitOf, toDist, distanceKmOf, fmtDist, fmtPace } from './distance.js'
import { setLabel } from './history.js'

describe('cardio distance (#887)', () => {
  it('follows the speed unit: miles with mph, km otherwise', () => {
    expect(distUnitOf({ unit: 'kg' })).toBe('km')
    expect(distUnitOf({ unit: 'lb' })).toBe('mi')
    expect(distUnitOf({ unit: 'kg', speedUnit: 'mph' })).toBe('mi')
    expect(toDist(1.609344, 'mi')).toBe(1)
  })
  it('reads a saved distance, or computes distance from ordinary speed and time without mutation', () => {
    const s = { min: 30, km: 5, speed: 10 }
    const before = structuredClone(s)
    expect(distanceKmOf(s)).toBe(5)
    expect(distanceKmOf({ min: 30, speed: 8 })).toBe(4)
    expect(s).toEqual(before)
    expect(fmtDist(5, 'km')).toBe('5 km')
    expect(fmtPace({ min: 30, km: 5 }, 'km')).toBe('6:00 /km')
    expect(fmtPace({ min: 30 }, 'km')).toBe('')
  })
  it('a set with a distance reads as its distance and pace in the history', () => {
    const id = '2138'
    expect(setLabel(id, { min: 30, km: 5, speed: 10 }, { id, mode: 'cardio' }, 'kmh')).toBe('30 min · 5 km · 6:00 /km')
    expect(setLabel(id, { min: 30, speed: 8 }, { id, mode: 'cardio' }, 'kmh')).toBe('30 min @ 8 km/h')
  })
})
