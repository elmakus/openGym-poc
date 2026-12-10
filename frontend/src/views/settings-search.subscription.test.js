import { describe, expect, it } from 'vitest'
import { searchSettings } from './settings-pages.js'

describe('retired assistant subscription settings', () => {
  it('does not surface the retired assistant route in any supported context', () => {
    for (const ctx of [{}, { mobile: true, android: true }, { demo: true }])
      for (const q of ['subscription', 'chatgpt', 'claude'])
        expect(searchSettings(q, ctx).some(h => h.route === '/assistants' || h.title === 'Use your subscription')).toBe(false)
  })
})
