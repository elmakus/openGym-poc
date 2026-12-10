// @vitest-environment happy-dom
// Historical check-in flags must not enable the removed pre-workout feature.
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEF, useStore } from './store/useStore.js'
import { useUI } from './store/useUI.js'
import { startFlow } from './sheets.jsx'
import { isWarmupRow } from './lib/workout-model.js'

const BENCH = '0025'
const clone = v => JSON.parse(JSON.stringify(v))
const S = () => useStore.getState().S
function install(extra = {}) {
  const st = clone(DEF)
  Object.assign(st, {
    routines: [{ id: 'A', name: 'Push', emoji: 'dumbbell', ex: [{ id: BENCH, sets: 3, reps: 5, weight: 80 }] }],
    week: {}, dayPlan: {}, active: null, workouts: [], weighIn: false,
  }, extra)
  useStore.setState({ S: st, user: null })
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-11-06T12:00:00'))
  useUI.setState({ sheets: [], toasts: [] })
})
afterEach(() => {
  vi.useRealTimers()
})

describe('retired check-in on Start', () => {
  for (const dailyForm of [undefined, false, true]) {
    it('starts the planned session without a check-in even with flag ' + dailyForm, () => {
      const dayForm = { '2026-11-06': { sleep: 1, energy: 2, _ts: 1 } }
      install({ dailyForm, dayForm })
      act(() => startFlow(['A']))
      expect(useUI.getState().sheets).toHaveLength(0)
      expect(S().active).not.toBeNull()
      expect(S().active.noProg).toBeUndefined()
      expect(S().active.entries[0].sets.filter(r => !isWarmupRow(r)).map(r => r.w)).toEqual([80, 80, 80])
      expect(S().dayForm).toEqual(dayForm)
    })
  }
})
