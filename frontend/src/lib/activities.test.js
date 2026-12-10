import { describe, it, expect } from 'vitest'
import { readActivity, activitiesOf, activityStimuli } from './activities.js'
import { streakInfo } from './streak.js'
import { fatigueOf } from './recovery.js'
import { parseImport, mergeImport } from './import-csv.js'

const at = (iso, h = 18) => new Date(`${iso}T${String(h).padStart(2, '0')}:00:00`).getTime()

describe('activities: the stored entry', () => {
  it('reads a clean entry and drops broken ones', () => {
    expect(readActivity({ d: '2026-11-02', sport: 'run', min: 42.4, km: 8.123, src: 'hc' })).toEqual({ d: '2026-11-02', sport: 'run', min: 42, km: 8.12, src: 'hc' })
    expect(readActivity({ d: '2026-11-02', sport: 'quidditch', min: 30 }).sport).toBe('other')
    expect(readActivity({ d: '2026-11-02', sport: 'run', min: 0 })).toBe(null)
    expect(readActivity({ d: 'yesterday', sport: 'run', min: 30 })).toBe(null)
    expect(readActivity({ _ts: 5 })).toBe(null)
  })
  it('reads historical entries but never displays stamped tombstones', () => {
    const map = { a1: { d: '2026-11-02', sport: 'football', min: 90, _ts: 10 }, a2: { _ts: 20 } }
    expect(activitiesOf({ activities: map })).toHaveLength(1)
    expect(activitiesOf({ activities: map })[0]).toMatchObject({ id: 'a1', sport: 'football', min: 90 })
    expect(activitiesOf({ activities: { a1: { _ts: 20 } } })).toEqual([])
  })
})

describe('activities: the week streak', () => {
  const S = { workouts: [{ id: 'w', d: '2026-10-19', entries: [] }], activities: { a: { d: '2026-10-28', sport: 'football', min: 90 } } }
  it('counts only when the profile opted in', () => {
    expect(streakInfo(S, '2026-10-30').current).toBe(1)
    expect(streakInfo({ ...S, activityStreak: true }, '2026-10-30').current).toBe(2)
  })
  it('a removed activity counts for nothing', () => {
    expect(streakInfo({ ...S, activityStreak: true, activities: { a: { _ts: 3 } } }, '2026-10-30').current).toBe(1)
  })
})

describe('activities: the recovery model', () => {
  it('football tires the legs and leaves the arms alone', () => {
    const now = at('2026-11-02', 21)
    const S = { activities: { a: { d: '2026-11-02', sport: 'football', min: 90, at: at('2026-11-02', 18) } } }
    const f = fatigueOf([], now, { activities: activityStimuli(S, now) })
    expect(f.quadriceps).toBeGreaterThan(0.4)
    expect(f.hamstring).toBeGreaterThan(0.4)
    expect(f.biceps).toBe(0)
    // nothing without activities, and nothing once switched off
    expect(fatigueOf([], now).quadriceps).toBe(0)
    expect(activityStimuli({ ...S, activityRecovery: false }, now)).toEqual([])
  })
  it('fades with time and never counts the future', () => {
    const S = { activities: { a: { d: '2026-11-02', sport: 'run', min: 45, at: at('2026-11-02', 7) } } }
    const soon = at('2026-11-02', 9), later = at('2026-11-05', 9)
    const a = fatigueOf([], soon, { activities: activityStimuli(S, soon) }).calves
    const b = fatigueOf([], later, { activities: activityStimuli(S, later) }).calves
    expect(a).toBeGreaterThan(b)
    expect(activityStimuli(S, at('2026-11-01'))).toEqual([])
  })
})

describe('retired sport imports', () => {
  const sport = '<Workout workoutActivityType="HKWorkoutActivityTypeRunning" duration="42.5" durationUnit="min" sourceName="Other" startDate="2026-10-05 07:00:00 +0200"/>'
  it('rejects an activity-only health export', () => {
    expect(parseImport('<HealthData>' + sport + '</HealthData>', { unit: 'kg' }).error).toBeTruthy()
  })
  it('imports ordinary bodyweight without creating sport activities or altering old ones', () => {
    const weigh = '<Record type="HKQuantityTypeIdentifierBodyMass" unit="kg" value="80" startDate="2026-10-05 07:00:00 +0200"/>'
    const parsed = parseImport('<HealthData>' + sport + weigh + '</HealthData>', { unit: 'kg' })
    expect(parsed.kind).toBe('bodyweight')
    expect(parsed.bodyweight).toHaveLength(1)
    expect(parsed.activities).toBeUndefined()
    const activities = { a: { d: '2026-10-01', sport: 'run', min: 30, _ts: 1 } }
    const S = { workouts: [], bodyweight: [], customEx: [], exWeights: {}, activities: structuredClone(activities) }
    expect(mergeImport(S, parsed).added).toBe(1)
    expect(S.activities).toEqual(activities)
  })
  it('keeps a generic imported workout in workout history without converting it to a separate activity', () => {
    const w = { id: 'w1', d: '2026-10-01', name: 'Padel', entries: [{ id: 'c1', sets: [{ min: 75, done: true }] }] }
    const S = { workouts: [], bodyweight: [], customEx: [], exWeights: {}, activities: {} }
    expect(mergeImport(S, { workouts: [w], customEx: [{ id: 'c1', n: 'Padel' }] })).toEqual({ added: 1, skipped: 0 })
    expect(S.workouts[0]).toEqual(w)
    expect(S.activities).toEqual({})
  })
})
