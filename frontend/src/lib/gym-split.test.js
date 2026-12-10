import { describe, it, expect } from 'vitest'
import { lastEntryFor } from './history.js'
import { nextPrescription } from './progression.js'
import { buildCompletedWorkout } from './finish-workout.js'
import { mergeStates, STAMPED_MAPS } from './sync-merge.js'
import { STAMPED_MAPS as API_STAMPED_MAPS } from '../../../api/sync-stamps.js'

// 0160 is a cable row in the catalogue; the numbers are what matters here.
const EX = '0160'
const set = (w, r = 10) => ({ w, r, done: true })
const workout = (id, d, gym, w, brand) => ({
  id, d, start: Date.parse(d + 'T10:00:00Z'), end: Date.parse(d + 'T11:00:00Z'),
  ...(gym ? { gym: { id: gym, name: gym === 'a' ? 'Gym A' : 'Gym B' } } : {}),
  entries: [{ id: EX, sets: [set(w), set(w), set(w)], target: { id: EX, sets: 3, reps: 10, weight: w }, ...(brand ? { brand } : {}) }, { id: '0025', sets: [set(60, 5)] }],
})
const base = over => ({
  unit: 'kg', activeEquipId: 'a',
  equipProfiles: [{ id: 'a', name: 'Gym A', equipment: [] }, { id: 'b', name: 'Gym B', equipment: [] }],
  workouts: [workout('w0', '2026-10-01', null, 12), workout('w1', '2026-10-05', 'a', 15), workout('w2', '2026-10-07', 'b', 10)],
  ...over,
})
const split = (brands) => ({ [EX]: { split: true, ...(brands ? { brands } : {}), _ts: 1 } })

describe('retired separate gym numbers', () => {
  it('uses routine history regardless of a legacy split setting or current gym', () => {
    const S = base({ exGym: split({ a: 'Matrix' }) })
    const before = structuredClone(S)
    const cfg = { id: EX, sets: 3, reps: 10, weight: 15, prog: 'linear', inc: 2.5 }
    expect(lastEntryFor(S, EX).sets[0].w).toBe(10)
    expect(lastEntryFor({ ...S, activeEquipId: 'b' }, EX).sets[0].w).toBe(10)
    expect(nextPrescription(S, cfg, null)).toEqual(nextPrescription({ ...S, exGym: {} }, cfg, null))
    expect(S).toEqual(before)
  })
  it('keeps old entry brand on a saved edit without stamping a new brand', () => {
    const active = { id: 'x', d: '2026-11-01', start: 1, entries: [{ id: EX, sets: [set(15)], brand: 'Old' }, { id: '0025', sets: [set(60)] }], gym: { id: 'a', name: 'Gym A' } }
    const w = buildCompletedWorkout(active, { end: 2 })
    expect(w.entries[0].brand).toBe('Old')
    expect('brand' in w.entries[1]).toBe(false)
    expect(w.gym).toEqual(active.gym)
  })
  it('syncs per exercise, the newer choice winning, on both sides', () => {
    expect(STAMPED_MAPS).toContain('exGym')
    expect(API_STAMPED_MAPS).toEqual(STAMPED_MAPS)
    const local = { _ts: 2, exGym: { [EX]: { split: true, _ts: 20 }, a: { split: false, _ts: 1 } } }
    const remote = { _ts: 3, exGym: { [EX]: { split: false, _ts: 10 }, a: { split: true, _ts: 5 } } }
    const m = mergeStates(local, remote)
    expect(m.exGym[EX].split).toBe(true)
    expect(m.exGym.a.split).toBe(true)
  })
})
