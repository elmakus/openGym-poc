import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { LANGUAGES, ANDROID } from '../../scripts/voice-strings.mjs'

const root = join(import.meta.dirname, '..', '..')

describe('the Android shortcuts', () => {
  const res = join(root, 'android/app/src/main/res')
  const shortcuts = readFileSync(join(res, 'xml/shortcuts.xml'), 'utf8')
  const manifest = readFileSync(join(root, 'android/app/src/main/AndroidManifest.xml'), 'utf8')

  it('names only labels it has', () => {
    const used = [...shortcuts.matchAll(/@string\/(\w+)/g)].map(m => m[1])
    expect(used.length).toBeGreaterThan(0)
    for (const name of used) expect(Object.keys(ANDROID), name).toContain(name)
  })

  it('has every launcher label in all supported Android languages', () => {
    const folder = { 'pt-PT': 'values-pt', 'pt-BR': 'values-pt-rBR', 'zh-Hans': 'values-zh-rCN', 'zh-Hant': 'values-zh-rTW' }
    for (const dir of ['values', ...LANGUAGES.map(l => folder[l] || `values-${l}`)]) {
      const xml = readFileSync(join(res, dir, 'voice_strings.xml'), 'utf8')
      for (const name of Object.keys(ANDROID)) expect(xml, dir).toMatch(new RegExp(`<string name="${name}">[^<]+</string>`))
    }
  })

  it('opens links the app follows', async () => {
    const { parseWidgetLink } = await import('./widget-links.js')
    const links = [...shortcuts.matchAll(/android:data="([^"]+)"/g)].map(m => m[1])
    expect(links).toHaveLength(3)
    for (const url of links) expect(parseWidgetLink(url), url).not.toBeNull()
    expect(parseWidgetLink('opengym://weigh-in?w=78.2')).toMatchObject({ w: 78.2 })
  }, 30000)

  it('is on every launcher icon (a new alias needs it too)', () => {
    const aliases = [...manifest.matchAll(/<activity-alias[\s\S]*?<\/activity-alias>/g)].map(m => m[0]).filter(a => a.includes('category.LAUNCHER'))
    expect(aliases.length).toBeGreaterThan(1)
    for (const a of aliases) expect(a, /android:name="([^"]+)"/.exec(a)[1]).toContain('android:resource="@xml/shortcuts"')
  })
})
