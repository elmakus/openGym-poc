import { describe, expect, it } from 'vitest'
import { pageVisible, searchSettings } from './settings-pages.js'

const phone = { mobile: true, android: true, mod: () => true, user: null }
const titles = q => searchSettings(q, phone, s => s).map(h => h.title)

describe('standard Android settings', () => {
  it('retains network diagnostics and authorized API tokens without retired pages', () => {
    expect(pageVisible('coach', phone)).toBe(false)
    expect(pageVisible('zepp', phone)).toBe(false)
    expect(pageVisible('api-tokens', { ...phone, user: { id: 'u' }, apiTokens: true })).toBe(true)
    expect(pageVisible('network', phone)).toBe(true)
    expect(pageVisible('network', { mobile: false })).toBe(false)
  })
  it('keeps normal server and import options', () => {
    expect(titles('connect to my server')).toContain('Connect to my server')
    expect(titles('hevy')).toContain('Import from Hevy')
    expect(titles('network log')).toContain('Network log')
    expect(titles('ai coach')).not.toContain('AI Coach')
  })
})
