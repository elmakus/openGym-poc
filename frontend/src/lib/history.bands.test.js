import { describe, expect, it } from 'vitest'
import { buildSets, setLabel } from './history.js'
import { setKnownBands } from './bands.js'

// Reddit: "15 reps with red", and the next session starts where the bands left off.
const BANDS = [
  { id: 'y', name: 'Yellow', color: '#f2c94c', kg: 5 },
  { id: 'r', name: 'Red', color: '#eb5757', kg: 10 },
  { id: 'g', name: 'Green', color: '#27ae60', kg: 15 },
]
const BAND_EX = '0005' // band alternate biceps curl
const LIFT = '0025'
const cfg = (extra = {}) => ({ id: BAND_EX, sets: 2, reps: 12, weight: 0, mode: 'reps', ...extra })
const after = sets => ({ bands: BANDS, workouts: [{ id: 'w1', d: '2026-11-01', entries: [{ id: BAND_EX, sets }] }] })

describe('the set line', () => {
  it('reads "15 × Red + Yellow", "20×15 + Red" with a weight too', () => {
    setKnownBands(BANDS)
    expect(setLabel(BAND_EX, { w: 0, r: 15, bands: ['r', 'y'], done: true }, cfg())).toBe('15 × Red + Yellow')
    expect(setLabel(LIFT, { w: 20, r: 15, bands: ['r'], done: true }, { id: LIFT, mode: 'reps' })).toBe('20×15 + Red')
    expect(setLabel(LIFT, { w: 20, r: 15, done: true }, { id: LIFT, mode: 'reps' })).toBe('20×15')
  })
})

describe('no dedicated band authoring or automatic progression', () => {
  it('does not copy old plan or historical bands to new work rows', () => {
    const S = after([{ w: 0, r: 12, bands: ['y'], done: true }, { w: 0, r: 13, bands: ['y'], done: true }])
    const old = cfg({ bands: ['r'], repsMin: 8, repsMax: 12 })
    const before = structuredClone({ S, old })
    expect(buildSets(S, old).every(s => !('bands' in s))).toBe(true)
    expect(buildSets({ bands: BANDS, workouts: [] }, old).every(s => !('bands' in s))).toBe(true)
    expect({ S, old }).toEqual(before)
  })
})
