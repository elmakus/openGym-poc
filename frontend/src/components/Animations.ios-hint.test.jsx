// Settings → Animation quality on an iPhone names the iOS switch that pauses every animated image
// (Accessibility › Motion › Auto-Play Animated Images); Android and the web don't see it.
import { describe, it, expect, afterEach, vi } from 'vitest'
import { platformNow } from '../lib/platform-now.js'

describe('retained animation platforms', () => {
  afterEach(() => { delete globalThis.Capacitor; vi.restoreAllMocks() })
  it('does not treat the removed iOS native shell as supported', () => {
    globalThis.Capacitor = { getPlatform: () => 'ios' }
    expect(platformNow()).toBeNull()
  })
  it('stays away on Android and the web', () => {
    globalThis.Capacitor = { getPlatform: () => 'android' }
    expect(platformNow()).toBe('android')
    delete globalThis.Capacitor
    expect(platformNow()).toBe(null)
  })
  it('does not offer removed native-only animation guidance', async () => {
    const src = (await import('node:fs')).readFileSync(new URL('./Animations.jsx', import.meta.url), 'utf8')
    expect(src).not.toContain('Auto-Play Animated Images')
  })
})
