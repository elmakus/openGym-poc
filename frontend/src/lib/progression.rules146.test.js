import { describe, it, expect } from 'vitest'
import { nextPrescription, POLICIES, POLICIES_FOR, POLICY_NAME, profileRule, policyFor } from './progression.js'
import { buildSessionEntries } from './session-start.js'

describe('retired progression policies', () => {
  const removed = ['steady', 'undulating', 'density']
  it('offers only retained policies at profile, routine and occurrence level', () => {
    for (const p of removed) {
      expect(POLICIES).not.toContain(p)
      expect(POLICIES_FOR.reps).not.toContain(p)
      expect(POLICY_NAME[p]).toBeUndefined()
      expect(profileRule({ progDefault: p })).toBe('off')
      expect(policyFor({ prog: p }, null, 'reps')).toBe('off')
      expect(policyFor({}, { prog: p }, 'reps')).toBe('off')
    }
    for (const p of ['linear', 'greyskull', 'double', 'triple', 'ladder', 'off'])
      expect(policyFor({ prog: p }, null, 'reps')).toBe(p)
    expect(profileRule({})).toBe('linear')
  })
  it.each(removed)('does not run %s or rewrite historical records', prog => {
    const cfg = { id: '0025', sets: 3, reps: 10, repsMin: 8, weight: 50, inc: 2.5, mode: 'reps', prog, restSec: 90, restMin: 60 }
    const routine = { id: 'r', name: 'A', ex: [cfg] }
    const history = [{ id: 'w', d: '2026-11-01', routineId: 'r', entries: [{ id: cfg.id, rid: 'r', target: { ...cfg, dup: 1 }, sets: [1, 2, 3].map(() => ({ w: 50, r: 12, done: true })) }] }]
    const S = { unit: 'kg', workouts: structuredClone(history), exWeights: {}, routines: [routine] }
    expect(nextPrescription(S, cfg, routine)).toEqual({ policy: 'off', kind: 'off' })
    const [entry] = buildSessionEntries(S, routine)
    expect(entry.target.dup).toBeUndefined()
    expect(entry.target.restSec).toBe(90)
    expect(S.workouts).toEqual(history)
    expect(S.routines[0].ex[0].prog).toBe(prog)
  })
})
