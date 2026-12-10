import { describe, expect, it } from 'vitest'
import { applyIntensifierPlan } from './history.js'
import { isClusterSet, clustersOf } from './workout-model.js'

describe('retired cluster plan', () => {
  it('does not generate cluster rows, while legacy cluster data stays readable', () => {
    const cfg = { id: '0025', sets: 3, reps: 9, intensifier: { type: 'cluster', size: 3, restSec: 20 } }
    const rows = [{ w: 60, r: 5, phase: 'warmup' }, { w: 100, r: 9 }]
    const before = structuredClone(cfg)
    expect(applyIntensifierPlan(rows, cfg, 2.5)).toBe(rows)
    expect(cfg).toEqual(before)
    const legacy = { w: 100, r: 9, type: 'restpause', cluster: true, clusters: [{ r: 3, restSec: 20 }, { r: 3, restSec: 20 }, { r: 3, restSec: 20 }] }
    expect(isClusterSet(legacy)).toBe(true)
    expect(clustersOf(legacy)).toEqual(legacy.clusters)
  })
})
