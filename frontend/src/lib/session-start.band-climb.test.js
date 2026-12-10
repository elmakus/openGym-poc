import { describe, expect, it } from 'vitest'
import { buildSessionEntries } from './session-start.js'

// Night QA 146: every set at the top with Red, and the next session handed out Green AND 13 reps.
const BANDS = [
  { id: 'y', name: 'Yellow', color: '#f2c94c', kg: 5 },
  { id: 'r', name: 'Red', color: '#eb5757', kg: 10 },
  { id: 'g', name: 'Green', color: '#27ae60', kg: 15 },
]
const routine = { id: 'r1', name: 'Bands', ex: [{ id: '0005', sets: 2, reps: 12, weight: 0, mode: 'reps', bands: ['r'] }] }
const stateAfter = reps => ({
  unit: 'kg', bands: BANDS, routines: [routine], week: {},
  workouts: [{ id: 'w1', d: '2026-11-01', start: 1, end: 2, routineId: 'r1', name: 'Bands',
    entries: [{ id: '0005', target: { reps: 12, weight: 0, mode: 'reps' }, sets: reps.map(r => ({ w: 0, r, bands: ['r'], done: true })) }] }],
})

describe('retired band progression', () => {
  it.each([[12, 12], [12, 10]])('does not stamp a new band or replace the normal rep policy', (a, b) => {
    const S = stateAfter([a, b])
    const before = structuredClone(S)
    const [entry] = buildSessionEntries(S, routine)
    expect(entry.sets.every(s => !('bands' in s))).toBe(true)
    expect(entry.target.bands).toBeUndefined()
    expect(S).toEqual(before)
  })
})
