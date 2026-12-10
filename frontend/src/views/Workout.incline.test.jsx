// @vitest-environment happy-dom
// Treadmill incline (Discord "Add incline level for treadmill"): a third column on the cardio
// rows that have a grade, stepped and typed in half percents up to 40, and stored on the set.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Workout from './Workout.jsx'
import { DEF, useStore } from '../store/useStore.js'

vi.mock('../lib/sound.js', () => ({ beep: vi.fn(), vibrate: vi.fn(), alertBuzz: vi.fn(), unlock: vi.fn() }))
vi.mock('../lib/api.js', () => ({ api: vi.fn(() => Promise.resolve({})) }))

globalThis.IS_REACT_ACT_ENVIRONMENT = true
const TREADMILL = '2259'   // walking on treadmill
const BIKE = '2138'        // stationary bike, cardio
let root, container

function mount(id, sets, more = {}) {
  if (root) unmount()
  const S = JSON.parse(JSON.stringify(DEF))
  S.active = {
    id: 'incline-test', d: '2026-10-09', start: Date.now(), routineId: null, name: 'Cardio', bw: null, cur: 0, ...more,
    entries: [{ id, target: more.target || { sets: 1, min: 20, speed: 5 }, sets }],
  }
  useStore.setState({ S, user: null })
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() => root.render(<MemoryRouter><Workout /></MemoryRouter>))
}
function unmount() {
  act(() => root.unmount())
  container.remove()
  root = null
}
afterEach(() => { if (root) unmount() })

const cells = () => container.querySelector('.setrow').querySelectorAll('.stp')
const inclineCell = () => container.querySelector('.setrow .stp.inc')
const stored = () => useStore.getState().S.active.entries[0].sets[0]
const heads = () => [...container.querySelectorAll('.sethead span')].map(s => s.textContent).filter(Boolean)
function type(input, value) {
  act(() => {
    Object.getOwnPropertyDescriptor(input.constructor.prototype, 'value').set.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

describe('the incline column', () => {
  it('sits after the speed on a treadmill, steps in half percents and stores on the set', () => {
    mount(TREADMILL, [{ min: 20, speed: 5, done: false }])
    expect(cells()).toHaveLength(3)
    expect(heads()).toEqual(['Duration (min)', 'Speed (km/h)', 'Incline (%)'])
    // No grade logged yet: the field is empty, not a 0 nobody typed.
    expect(inclineCell().querySelector('input').value).toBe('')
    expect('incline' in stored()).toBe(false)
    act(() => inclineCell().querySelector('button[aria-label*=": Increase"]').click())
    expect(stored().incline).toBe(0.5)
    type(inclineCell().querySelector('input'), '12')
    expect(stored().incline).toBe(12)
    // A typo past what any treadmill does lands on the top, never on a grade nobody can walk.
    type(inclineCell().querySelector('input'), '60')
    expect(stored().incline).toBe(40)
    act(() => inclineCell().querySelector('button[aria-label*=": Increase"]').click())
    expect(stored().incline).toBe(40)
    // Cleared, the key goes, and the set is a flat one again.
    type(inclineCell().querySelector('input'), '')
    expect('incline' in stored()).toBe(false)
  })

  it('does not expose resistance logging on a bike and preserves a legacy grade', () => {
    mount(BIKE, [{ min: 20, speed: 25, level: 9, done: false }])
    expect(cells()).toHaveLength(2)
    expect(heads()).toEqual(['Duration (min)', 'Speed (km/h)'])
    expect(stored().level).toBe(9)
    expect(container.textContent).toContain('Level 9')
    const add = [...container.querySelectorAll('button')].find(b => /Add set/.test(b.textContent))
    act(() => add.click())
    expect(useStore.getState().S.active.entries[0].sets[1]).not.toHaveProperty('level')
    mount(BIKE, [{ min: 20, speed: 25, incline: 3, done: false }])
    expect(inclineCell().querySelector('input').value).toBe('3')
    expect(heads()).toContain('Incline (%)')
  })

  it('shows metres of a legacy distance routine without a reps input or editable distance', () => {
    mount('4428', [{ m: 35, w: 25, done: false }], { target: { mode: 'distance', sets: 1, m: 35, weight: 25 } })
    expect(heads()).toEqual(['Weight (kg)', 'Metres'])
    expect(container.querySelector('.setrow').textContent).toContain('35 m')
    expect(container.querySelectorAll('.setrow input')).toHaveLength(1)
    const add = [...container.querySelectorAll('button')].find(b => /Add set/.test(b.textContent))
    act(() => add.click())
    const rows = useStore.getState().S.active.entries[0].sets
    expect(rows).toEqual([{ m: 35, w: 25, done: false }, { m: 35, w: 25, done: false }])
    expect(rows.every(r => !('r' in r))).toBe(true)
  })

  it('copies the grade onto a set added below', () => {
    mount(TREADMILL, [{ min: 20, speed: 5, incline: 8, done: true }])
    const add = [...container.querySelectorAll('button')].find(b => /Add set/.test(b.textContent))
    act(() => add.click())
    expect(useStore.getState().S.active.entries[0].sets[1]).toMatchObject({ min: 20, speed: 5, incline: 8, done: false })
  })
})
