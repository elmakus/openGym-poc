// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { todayISO } from '../lib/format.js'
import DailyFormCard from './DailyFormCard.jsx'

const mocks = vi.hoisted(() => ({ health: null, changed: null }))
vi.mock('../lib/mobile.js', () => ({ MOBILE: true }))
vi.mock('../lib/health-sync.js', () => ({
  loadHealth: async () => mocks.health,
  onHealthChange: fn => { mocks.changed = fn; return () => { mocks.changed = null } },
}))
let host, root
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  mocks.health = { readVitals: true, vitals: { days: { [todayISO()]: { sleepMin: 450, rhr: 57, hrv: 55, steps: 8192 } } } }
})
afterEach(() => { act(() => root.unmount()); host.remove() })
describe('Health Connect vitals', () => {
  it('shows all four local readings and no subjective check-in', async () => {
    await act(async () => root.render(<DailyFormCard />))
    for (const label of ['Sleep', 'Resting heart rate', 'HRV (RMSSD)', 'Steps today', 'From Health Connect']) expect(host.textContent).toContain(label)
    expect(host.querySelectorAll('.dfc-vital')).toHaveLength(4)
    expect(host.textContent).not.toContain('Check in before workouts?')
  })
  it('labels SDNN without mistaking it for RMSSD and formats sleep duration', async () => {
    mocks.health.vitals.hrvKind = 'sdnn'
    await act(async () => root.render(<DailyFormCard />))
    expect(host.textContent).toContain('7 h 30 min')
    expect(host.textContent).toContain('HRV (SDNN)')
    expect(host.textContent).not.toContain('HRV (RMSSD)')
  })
  it('hides when reading is disabled and updates on a local permission change', async () => {
    mocks.health.readVitals = false
    await act(async () => root.render(<DailyFormCard />))
    expect(host.innerHTML).toBe('')
    act(() => mocks.changed({ ...mocks.health, readVitals: true }))
    expect(host.querySelectorAll('.dfc-vital')).toHaveLength(4)
    act(() => mocks.changed({ ...mocks.health, readVitals: false }))
    expect(host.innerHTML).toBe('')
  })
})
