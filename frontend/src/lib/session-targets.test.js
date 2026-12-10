import { describe, it, expect } from 'vitest'
import { buildSessionEntries } from './session-start.js'
import { buildCompletedWorkout } from './finish-workout.js'
import { mergeStates, STAMPED_MAPS } from './sync-merge.js'
import { STAMPED_MAPS as API_STAMPED_MAPS } from '../../../api/sync-stamps.js'

const DAY = '2026-11-09'
// The issue's synthetic example: three working sets, double progression over 6-10, one day's
// target of 3 × 60 kg × 8 with three warm-ups of its own.
const routine = { id: 'r1', name: 'Upper', prog: 'double', ex: [
  { id: '0025', sets: 3, reps: 10, repsMin: 6, weight: 55, prog: 'double', inc: 2.5 },
  { id: '0098', sets: 3, reps: 12, weight: 20 },
] }
const target = over => ({
  rid: 'r1', d: DAY, unit: 'kg', by: 'Coach Ana', _ts: 5,
  ex: [{ id: '0025', rows: [
    { w: 20, r: 5, warmup: true }, { w: 30, r: 3, warmup: true }, { w: 40, r: 3, warmup: true },
    { w: 60, r: 8, rest: 180 }, { w: 60, r: 8, rest: 180 }, { w: 60, r: 8, rest: 180 },
  ] }],
  ...over,
})
const state = (targets, over) => ({ unit: 'kg', routines: [routine], workouts: [], week: {}, sessionTargets: targets, active: { d: DAY }, ...over })

describe('retired session targets', () => {
  it('builds the routine normally even when an old target matches its day', () => {
    const S = state({ t1: target() })
    const before = structuredClone(S)
    const entries = buildSessionEntries(S, routine)
    expect(entries).toEqual(buildSessionEntries(state({}), routine))
    expect(entries.every(e => e.sessionTarget === undefined)).toBe(true)
    expect(S).toEqual(before)
  })
  it('ignores retired plan features together while keeping the failure plan and source data', () => {
    for (const intensifier of [{ type: 'cluster', size: 3, restSec: 20 }, { type: 'dropset', on: 'last', count: 1, pct: 20 }]) {
      const r = { id: 'r1', ex: [{ id: '0025', sets: 2, reps: 8, weight: 55, prog: 'steady', bands: ['red'], intensifier, lastToFailure: true }] }
      const S = state({ t1: target() }, { routines: [r] })
      const before = structuredClone(S)
      const [entry] = buildSessionEntries(S, r)
      expect(entry.sets).toHaveLength(2)
      expect(entry.sets.every(s => s.w === 55 && s.r === 8 && !s.bands && !s.drops && !s.clusters)).toBe(true)
      expect(entry.sets[1].failure).toBe(true)
      expect(entry.sessionTarget).toBeUndefined()
      expect(S).toEqual(before)
    }
  })
  it('does not stamp a legacy live marker on completed workouts', () => {
    const entries = [{ id: '0025', sessionTarget: { id: 't1' }, sets: [{ w: 60, r: 8, done: true }] }]
    const w = buildCompletedWorkout({ id: 'w1', d: DAY, start: 1, entries }, { end: 2 })
    expect('sessionTarget' in w.entries[0]).toBe(false)
    expect(w.entries[0].sets[0]).toMatchObject({ w: 60, r: 8, done: true })
  })
  it('syncs per target on both sides', () => {
    expect(STAMPED_MAPS).toContain('sessionTargets')
    expect(API_STAMPED_MAPS).toEqual(STAMPED_MAPS)
    const m = mergeStates({ _ts: 1, sessionTargets: { t1: target({ _ts: 9, used: 'w1' }) } }, { _ts: 2, sessionTargets: { t1: target({ _ts: 3 }), t2: target({ _ts: 4 }) } })
    expect(m.sessionTargets.t1.used).toBe('w1')
    expect(m.sessionTargets.t2).toBeTruthy()
  })
})
