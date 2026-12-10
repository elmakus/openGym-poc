// Settings → Integrations (v1.4.4): which card shows where, and what it says.
import { describe, expect, it } from 'vitest'
import { cardState, directory, CARDS, WORKS_WITH, PILL } from './integrations.js'

const web = { mobile: false, platform: null, user: null, demo: false, health: null, server: null, offered: [] }
const ids = ctx => directory(ctx).flatMap(c => c.cards.map(x => x.id))

describe('the directory', () => {
  it('a guest in a browser sees the phone-only stores as such, and no outgoing integrations', () => {
    expect(cardState('apple-health', web)).toBeNull()
    expect(cardState('health-connect', web)).toEqual({ status: 'device', action: null })
    expect(cardState('webhook', web)).toBeNull()
    expect(ids(web)).not.toContain('webhook')
    expect(cardState('mcp', web)).toBeNull()
    expect(ids(web)).not.toContain('mcp')
    expect(ids({ ...web, coach: true })).not.toContain('coach')
    expect(directory(web).map(c => c.id)).toEqual(['health', 'training'])
  })

  it('a phone shows its own store only, by what the store says', () => {
    const android = { ...web, mobile: true, platform: 'android', health: { status: 'available', on: false } }
    expect(cardState('apple-health', android)).toBeNull()
    expect(cardState('health-connect', android)).toEqual({ status: 'off', action: 'connect' })
    expect(cardState('health-connect', { ...android, health: { status: 'available', readHr: true } }).status).toBe('connected')
    expect(cardState('health-connect', { ...android, health: { status: 'available', on: true, error: 'permission' } })).toEqual({ status: 'attention', action: 'manage' })
    expect(cardState('health-connect', { ...android, health: { status: 'missing' } })).toEqual({ status: 'off', action: 'connect' })
    expect(cardState('health-connect', { ...android, health: { status: 'unsupported' } }).status).toBe('device')
    const ios = { ...web, mobile: true, platform: 'ios', health: { status: 'available', on: true } }
    expect(cardState('health-connect', ios)).toBeNull()
    expect(cardState('apple-health', ios)).toBeNull()
    expect(cardState('webhook', ios)).toBeNull()
    expect(cardState('coach', { ...ios, coachMode: 'byok' })).toBeNull()
    expect(cardState('coach', ios)).toBeNull()
  })

  it('the demo has no Hevy key to spend and no server', () => {
    const demo = { ...web, demo: true }
    expect(cardState('hevy', demo)).toBeNull()
    expect(cardState('webhook', demo)).toBeNull()
  })

  it('every card says what it does, and the "works with" list has no Connect of its own', () => {
    for (const c of CARDS) { expect(c.desc).toBeTruthy(); expect(c.syncs.length).toBeGreaterThan(0) }
    expect(WORKS_WITH.map(w => w.name)).toEqual(['COROS', 'Polar', 'Fitbit', 'Samsung Health', 'Oura', 'Withings', 'Renpho'])
    expect(WORKS_WITH.every(w => ['hr', 'weight', 'both'].includes(w.reads))).toBe(true)
    expect(Object.keys(PILL)).toEqual(['connected', 'off', 'attention', 'device'])
  })
})


it('retired integrations stay absent with legacy flags, including signed-in administrators', () => {
  const ctx = { ...web, user: { id: 'u', admin: true }, tokens: true, coach: true, offered: ['strava', 'webhook'], webdav: {}, nutrition: {}, calendar: { on: true } }
  for (const id of ['webhook', 'mcp', 'coach', 'calendar', 'strava', 'webdav', 'opennutrition', 'apple-health']) {
    expect(cardState(id, ctx)).toBeNull()
    expect(ids(ctx)).not.toContain(id)
  }
})
it('body composition and vitals count as connected, not a retired sport read', () => {
  const android = { ...web, mobile: true, platform: 'android' }
  for (const k of ['readBody', 'readVitals']) expect(cardState('health-connect', { ...android, health: { status: 'available', [k]: true } }).status).toBe('connected')
  expect(cardState('health-connect', { ...android, health: { status: 'available', readSport: true } }).status).toBe('off')
})
