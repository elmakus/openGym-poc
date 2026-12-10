// All scheduled routines are combined, including profiles with historical split flags.
import { describe, expect, it } from 'vitest'
import { daySessions, daySessionsStatus } from './day-sessions.js'

const iso = '2026-11-02'  // a Monday
const base = () => ({
  routines: [{ id: 'run', name: 'Run + lift', ex: [{ id: '0043' }] }, { id: 'ankle', name: 'Ankles', ex: [{ id: '0009' }] }],
  week: { 1: ['run', 'ankle'] }, dayPlan: {}, workouts: [], queue: null,
})

describe('day sessions (#908)', () => {
  it('a combined day is one session, the way it always was', () => {
    expect(daySessions(base(), iso, iso)).toEqual([['run', 'ankle']])
  })
  it('ignores historical split flags without changing saved history', () => {
    const S = { ...base(), weekApart: { 1: true } }
    expect(daySessions(S, iso, iso)).toEqual([['run', 'ankle']])
    S.workouts = [{ id: 'w1', d: iso, start: 1, end: 2, routineIds: ['run'], entries: [] }]
    expect(daySessionsStatus(S, iso).map(x => !!x.done)).toEqual([false])
    S.workouts.push({ id: 'w2', d: iso, start: 3, end: 4, routineIds: ['ankle'], entries: [] })
    expect(daySessionsStatus(S, iso).map(x => !!x.done)).toEqual([true])
    expect(S.weekApart).toEqual({ 1: true })
    expect(S.workouts).toHaveLength(2)
  })
  it('a rest day has no sessions', () => {
    expect(daySessions({ ...base(), week: {} }, iso, iso)).toEqual([])
  })
})
