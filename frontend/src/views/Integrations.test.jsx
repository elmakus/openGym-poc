// @vitest-environment happy-dom
// Settings → Integrations: the retained cards by platform and Settings search.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({
  user: null, config: null, MOBILE: false, health: null, sheets: [], navs: [], toast: null, calls: [], answers: {}, menu: null,
}))
vi.mock('../store/useStore.js', () => {
  const snap = () => ({ S: {}, user: mocks.user, config: mocks.config, coachLocal: null })
  const useStore = selector => (selector ? selector(snap()) : snap())
  useStore.getState = snap
  return { useStore }
})
vi.mock('../store/useUI.js', () => {
  const snap = () => ({ toast: mocks.toast, openSheet: render => { mocks.sheets.push(render); return { close: vi.fn() } } })
  const useUI = selector => (selector ? selector(snap()) : snap())
  useUI.getState = snap
  return { useUI }
})
vi.mock('react-router-dom', () => ({ useNavigate: () => (...a) => mocks.navs.push(a), useLocation: () => ({ pathname: '/settings/integrations', search: mocks.search || '' }) }))
vi.mock('../lib/api.js', () => ({
  api: vi.fn(async (path, opts) => {
    const body = opts?.body ? JSON.parse(opts.body) : null
    mocks.calls.push([path.split('?')[0], body])
    const a = mocks.answers[path.split('?')[0]]
    if (a instanceof Error) throw a
    return typeof a === 'function' ? a(body) : a ?? {}
  }),
  appBase: () => '/',
}))
vi.mock('../lib/mobile.js', () => ({ get MOBILE() { return mocks.MOBILE } }))
vi.mock('../lib/demo.js', () => ({ DEMO: false }))
vi.mock('../lib/health-sync.js', () => ({
  healthStatus: () => Promise.resolve(mocks.health ? { status: mocks.health.status, platform: mocks.health.platform } : { status: 'unsupported' }),
  loadHealth: () => Promise.resolve(mocks.health || {}),
  onHealthChange: () => () => {},
  disableHealth: vi.fn(async () => ({})),
  disableRead: vi.fn(async () => ({})),
}))
vi.mock('../sheets.jsx', () => ({
  importFromApp: vi.fn(), importFromHevy: vi.fn(),
  menuSheet: o => { mocks.menu = o },
}))
vi.mock('../components/CsvExportSheet.jsx', () => ({ csvExportSheet: vi.fn() }))

import IntegrationsPage from './Integrations.jsx'
import { importFromHevy } from '../sheets.jsx'
import { searchSettings } from './settings-pages.js'

let host, root, sheetHost, sheetRoot
beforeEach(() => {
  Object.assign(mocks, { user: null, config: null, MOBILE: false, health: null, sheets: [], navs: [], calls: [], answers: {}, menu: null, toast: vi.fn() })
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  sheetHost = document.createElement('div'); document.body.appendChild(sheetHost); sheetRoot = createRoot(sheetHost)
})
afterEach(() => {
  act(() => { root.unmount(); sheetRoot.unmount() })
  host.remove(); sheetHost.remove()
})

const mount = async (props = {}) => {
  await act(async () => { root.render(<IntegrationsPage {...props} />) })
  await act(async () => { await Promise.resolve(); await Promise.resolve() })
}
const card = id => host.querySelector(`[data-card="${id}"]`)
const pill = id => card(id)?.querySelector('.intg-pill')?.textContent
const action = id => card(id)?.querySelector('.intg-act')
const closeSheet = vi.fn()
const showSheet = async () => {
  await act(async () => { sheetRoot.render(<>{mocks.sheets.at(-1)(closeSheet)}</>) })
  await act(async () => { await Promise.resolve() })
}
const sheetBtn = text => [...sheetHost.querySelectorAll('button')].find(b => b.textContent.trim() === text)

describe('the cards', () => {
  it('a guest in a browser: the health stores live in the phone app, without outgoing integrations', async () => {
    await mount()
    expect([...host.querySelectorAll('.sect-t')].map(e => e.textContent)).toEqual(['Health & devices', 'Works with', 'Training apps'])
    expect(card('apple-health')).toBeNull()
    expect(pill('health-connect')).toBe('Not available on this device')
    expect(action('health-connect')).toBeNull()
    expect(card('webhook')).toBeNull()
    expect(card('coach')).toBeNull()
    expect(card('mcp')).toBeNull()
    // Works with: names only, each a way to the explanation, none a Connect button.
    const chips = [...host.querySelectorAll('.intg-chip')].map(b => b.textContent)
    expect(chips).toEqual(['COROS', 'Polar', 'Fitbit', 'Samsung Health', 'Oura', 'Withings', 'Renpho'])
    act(() => host.querySelector('.intg-chip').click())
    await showSheet()
    expect(sheetHost.textContent).not.toContain('No extra connection needed:')
    expect(host.textContent).not.toContain('No extra connection needed:')
    expect(sheetHost.textContent).toContain('Not available on this device')
    // Screen readers hear the name and the state in one go.
    expect(card('health-connect').querySelector('.intg-open').getAttribute('aria-label')).toBe('Health Connect, Not available on this device')
  })

  it('on Android: Health Connect only, off until set up on its page; imports open their sheets', async () => {
    mocks.MOBILE = true
    mocks.health = { status: 'available', platform: 'android', on: false }
    await mount({ android: true })
    expect(card('apple-health')).toBeNull()
    expect(card('coach')).toBeNull()
    expect(pill('health-connect')).toBe('Off')
    act(() => action('health-connect').click())
    expect(mocks.navs).toEqual([['/settings/health-connect']])
    act(() => action('hevy').click())
    expect(importFromHevy).toHaveBeenCalled()
    // The detail sheet says what it does.
    act(() => card('health-connect').querySelector('.intg-open').click())
    await showSheet()
    expect(sheetHost.textContent).toContain('Finished workouts and weigh-ins go to Health Connect.')
    expect(sheetHost.textContent).toContain('Last sync')
    expect(host.textContent).toContain('No extra connection needed: they write to Health Connect, and openGym reads from there.')
    act(() => host.querySelector('.intg-chip').click())
    await showSheet()
    expect(sheetHost.textContent).toContain('Health Connect')
    expect(sheetHost.textContent).not.toContain('they write')
    expect(sheetBtn('Set up Health Connect')).toBeTruthy()
  })

  it('on Android, connected Health Connect offers Disconnect, which asks what happens to what it wrote', async () => {
    mocks.MOBILE = true
    mocks.health = { status: 'available', platform: 'android', on: true, at: Date.now() - 60000 }
    await mount({ android: true })
    expect(card('apple-health')).toBeNull()
    expect(pill('health-connect')).toBe('Connected')
    act(() => card('health-connect').querySelector('.intg-open').click())
    await showSheet()
    act(() => sheetBtn('Disconnect').click())
    expect(mocks.menu.title).toBe('Disconnect Health Connect?')
    expect(mocks.menu.items.map(i => i.label)).toEqual(['Stop, keep what it wrote', 'Stop and remove what it wrote'])
  })

  it('only offers API tokens to a signed-in profile with scoped tokens enabled', async () => {
    mocks.config = { api_tokens: true, mcp: true }
    await mount()
    expect(host.textContent).not.toContain('API tokens')
    mocks.user = { id: 'u1' }
    await mount()
    const row = [...host.querySelectorAll('button, .lrow')].find(e => e.textContent.trim() === 'API tokens')
    expect(row).toBeTruthy()
    act(() => row.click())
    expect(mocks.navs.at(-1)).toEqual(['/settings/api-tokens'])
    expect(card('mcp')).toBeNull()
    mocks.config = { api_tokens: false }
    await mount()
    expect(host.textContent).not.toContain('API tokens')
  })
  it('does not offer or request outgoing integrations, even with legacy server config', async () => {
    mocks.user = { id: 'u1' }
    mocks.config = { integrations: { providers: ['webhook'] }, coach: { enabled: true, provider: 'fixture' } }
    await mount()
    expect(card('webhook')).toBeNull()
    mocks.user = { id: 'u1', admin: true }
    await mount()
    expect(card('webhook')).toBeNull()
    expect(card('mcp')).toBeNull()
    expect(card('coach')).toBeNull()
    expect(card('csv')).not.toBeNull()
    expect(card('files')).not.toBeNull()
    expect(mocks.calls.some(([path]) => path.startsWith('/api/integrations'))).toBe(false)
  })
})

describe('the Settings search', () => {
  it('finds the page and its cards by what people type', () => {
    const ctx = { user: null, mobile: false, demo: false }
    const tr = s => s
    expect(searchSettings('integrations', ctx, tr)[0]).toMatchObject({ page: 'integrations', isPage: true })
    expect(searchSettings('home assistant', ctx, tr)).toEqual([])
    expect(searchSettings('mcp', ctx, tr)).toEqual([])
    expect(searchSettings('model context protocol', ctx, tr)).toEqual([])
    expect(searchSettings('garmin', ctx, tr)).toEqual([])
    expect(searchSettings('webhook', { user: { id: 'u', admin: true }, mobile: false, integrations: ['webhook'] }, tr)).toEqual([])
    // On a phone the health store is its own page, found under Integrations.
    const phone = searchSettings('health connect', { mobile: true, android: true }, tr)
    expect(phone[0]).toMatchObject({ page: 'health-connect', trail: 'Settings' })
  })


})
