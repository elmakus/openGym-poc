// #976: a paused workout's clock stands still, the pause is not counted in its length, it
// survives a reload (it lives in S.active), and finishing while paused ends it at the pause.
import { describe, expect, it } from 'vitest'
import { isPaused, resumeLegacyWorkout, stopAt, pauseSpans, pausedBetween } from './workout-pause.js'
import { buildCompletedWorkout, sessionEnd } from './finish-workout.js'

const live = () => ({ id: 'a', d: '2026-11-03', start: 1_000_000, cur: 0, entries: [] })

describe('compatibility for an already-paused workout', () => {
  it('stands the clock still, and resuming moves the start on by the pause', () => {
    const A = { ...live(), pausedAt: 1_600_000 }
    expect(isPaused(A)).toBe(true)
    resumeLegacyWorkout(A, 1_900_000)
    expect(isPaused(A)).toBe(false)
    expect(A.start).toBe(1_300_000)
    expect(A.pausedMs).toBe(300_000)
    expect(2_000_000 - A.start).toBe(700_000)
    const saved = structuredClone(A)
    resumeLegacyWorkout(A, 2_100_000)
    expect(A).toEqual(saved)
    expect(JSON.parse(JSON.stringify(A))).toEqual(A)   // a reload reads the same thing back
  })
  it('keeps each pause for the session end, so a long pause between sets is no forgotten workout (#1021)', () => {
    const MIN = 60_000
    const T0 = 1_000_000_000_000
    const A = { ...live(), start: T0, entries: [{ id: 'x', sets: [0, 5].map(m => ({ done: true, w: 50, r: 8, at: T0 + m * MIN })) }] }
    A.pausedAt = T0 + 10 * MIN
    expect(pauseSpans(A, T0 + 30 * MIN)).toEqual([{ from: T0 + 10 * MIN, to: T0 + 30 * MIN }])
    resumeLegacyWorkout(A, T0 + 50 * MIN)
    expect(A.pauses).toEqual([{ from: T0 + 10 * MIN, to: T0 + 50 * MIN }])
    expect(pausedBetween(A.pauses, T0, T0 + 60 * MIN)).toBe(40 * MIN)
    A.entries[0].sets.push({ done: true, w: 50, r: 8, at: T0 + 55 * MIN })
    const end = sessionEnd(A, T0 + 60 * MIN)
    expect(end).toBe(T0 + 60 * MIN)
    const w = buildCompletedWorkout(A, { end })
    expect((w.end - w.start) / MIN).toBe(20)   // 60 on the clock, 40 of it paused
    expect(w.pauses).toBeUndefined()           // live bookkeeping, not part of the saved workout
  })
  it('does not change a running, past or edited workout', () => {
    for (const A of [live(), { ...live(), pausedAt: 1_600_000, backfill: { durationMin: 60 } }, { ...live(), pausedAt: 1_600_000, editingWorkoutId: 'w1' }]) {
      const before = structuredClone(A)
      resumeLegacyWorkout(A, 2_000_000)
      expect(A).toEqual(before)
    }
  })
  it('a workout finished while paused ends at the pause', () => {
    const A = { ...live(), pausedAt: 1_600_000 }
    expect(stopAt(A, 5_000_000)).toBe(1_600_000)
    expect(stopAt(live(), 5_000_000)).toBe(5_000_000)
    const w = buildCompletedWorkout(A, { end: 5_000_000 })
    expect(w.end).toBe(1_600_000)
    expect(w.start).toBe(1_000_000)
  })
})
