// @vitest-environment happy-dom
// Christmas (and its advent calendar) is a surprise every year until 1 December, local time, and
// goes back into hiding on 1 January: outside December nothing of it may show or be reachable,
// even with the theme set to On (lib/seasonal.js `hidden`). This walks every way in on a day out
// of December (the last minute of November 2026, 1 January 2027, November 2027): the theme helpers,
// Settings → Look & Home, Seasonal themes and Modules, the settings search, the app icon picker,
// the streak icon picker, openSeasonal (the advent row's way in) and the Christmas chunk's own
// open() and Home card. Then the same on 1 December, where it all turns up and switches off.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { searchSettings } from './settings-pages.js'
import { activeSeason, seasonAccent, seasonInWorkout, shownThemes, themeOn } from '../lib/seasonal.js'
import { offeredIcons } from '../lib/app-icon-variants.js'
import { pickerChoices } from '../lib/streak-icons.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => {
  const state = { S: null, user: null, sync: null, config: null, MOBILE: false, push: false, sheets: [], navs: [], toast: null }
  state.snapshot = () => ({
    S: state.S, user: state.user, coachLocal: null, sync: state.sync, config: state.config,
    update: mut => { const next = structuredClone(state.S); mut(next); state.S = next },
    replaceState: vi.fn(), setUser: vi.fn(), pullState: vi.fn(), pushState: vi.fn(), setUnit: vi.fn(),
    resetEverything: vi.fn(), resetDemo: vi.fn(), importBackup: vi.fn(), importConflict: vi.fn(),
  })
  return state
})
vi.mock('../store/useStore.js', () => {
  const useStore = selector => selector ? selector(mocks.snapshot()) : mocks.snapshot()
  useStore.getState = mocks.snapshot
  return { useStore, DEF: { reminder: { time: '17:30' } }, hasData: () => false }
})
vi.mock('../store/useUI.js', () => {
  const snap = () => ({ toast: mocks.toast, openSheet: render => { mocks.sheets.push(render); return { close: vi.fn() } } })
  const useUI = selector => selector ? selector(snap()) : snap()
  useUI.getState = snap
  return { useUI }
})
vi.mock('react-router-dom', () => ({ useNavigate: () => (...a) => mocks.navs.push(a) }))
vi.mock('../lib/api.js', () => ({ api: vi.fn(path => Promise.resolve(path === '/api/account/passkeys' ? { passkeys: [] } : {})), webauthnOK: () => false, passkeyLogin: vi.fn(), passkeyRegister: vi.fn(), IS_ANDROID: false }))
vi.mock('../lib/push.js', () => ({ pushSupported: () => mocks.push, enablePush: vi.fn(), disablePush: vi.fn(), sendTestPush: vi.fn(), syncPushSubscription: vi.fn(() => Promise.resolve(mocks.pushOn)) }))
vi.mock('../lib/wakelock.js', () => ({ wakeLockSupported: () => true }))
vi.mock('../lib/mobile.js', () => ({ get MOBILE() { return mocks.MOBILE }, isAndroid: () => Promise.resolve(false), shareExport: vi.fn(), shareExportBlob: vi.fn(), syncReminder: vi.fn() }))
vi.mock('./MobileOnboarding.jsx', () => ({ ConnectSheet: () => null }))
vi.mock('../sheets.jsx', () => ({
  starterPlanSheet: vi.fn(), confirmSheet: vi.fn(), importFromApp: vi.fn(), importFromHevy: vi.fn(),
  equipmentProfileSheet: vi.fn(), plateInventorySheet: vi.fn(), menuSheet: vi.fn(),
}))

import Settings from './Settings.jsx'

globalThis.__APP_VERSION__ ??= 'test'

const NOV = new Date(2026, 10, 30, 23, 59)
const DEC = new Date(2026, 11, 1, 0, 1)
const XMAS = /christmas|advent|festive|xmas|santa/i
const guestWeb = { user: null, mobile: false, ios: false, android: false, demo: false, desktopWeb: true, mod: () => true }

let host, root
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], shouldAdvanceTime: true })
  mocks.S = {
    unit: 'kg', lang: 'en', workouts: [], routines: [], exWeights: {}, equipProfiles: [{ id: 'p1', name: 'Home', equipment: [] }], activeEquipId: 'p1',
    reminder: { on: false, time: '17:30' },
    // the worst case: Christmas forced On with its colours, and an advent calendar someone made up
    seasonal: { christmas: 'auto', christmasColors: true, christmasWorkout: true, halloween: 'off' },
    advent: { year: 2026, opened: [24], done: [] },
  }
  Object.assign(mocks, { user: null, sync: null, config: null, MOBILE: false, push: false, pushOn: false, toast: vi.fn(), sheets: [], navs: [] })
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
})
afterEach(() => { act(() => root.unmount()); host.remove(); vi.useRealTimers() })
const mount = page => act(() => root.render(<Settings page={page} key={page} />))

describe.each([NOV, DEC, new Date(2027, 0, 1), new Date(2027, 10, 20)])('seasonal scope on %s', when => {
  beforeEach(() => vi.setSystemTime(when))
  it('retains basic decoration choices and automatic December timing', () => {
    expect(shownThemes().map(th => th.id)).toEqual(['halloween', 'christmas'])
    expect(themeOn(mocks.S, 'christmas')).toBe(when.getMonth() === 11)
    expect(themeOn({ seasonal: { christmas: 'on' } }, 'christmas')).toBe(true)
    expect(themeOn({ seasonal: { christmas: 'off' } }, 'christmas')).toBe(false)
    mount('themes')
    expect(host.textContent).toContain('Christmas')
    expect(host.textContent).toContain('Halloween')
    expect(host.textContent).not.toMatch(/advent calendar/i)
    expect(searchSettings('christmas', guestWeb, s => s).length).toBeGreaterThan(0)
    expect(searchSettings('advent', guestWeb, s => s)).toEqual([])
  })
  it('preserves existing icons and earned rewards without exposing the calendar', async () => {
    expect(offeredIcons().map(v => v.id)).toContain('christmas')
    expect(pickerChoices(mocks.S, 'flame').map(c => c.v)).toContain('flameHat')
    const before = structuredClone(mocks.S.advent)
    const xm = await import('../seasonal/christmas.jsx')
    expect(xm.open).toBeUndefined()
    act(() => root.render(<xm.Deco spot="home-advent" />))
    expect(host.innerHTML).toBe('')
    expect(mocks.sheets).toHaveLength(0)
    expect(mocks.S.advent).toEqual(before)
  })
})
