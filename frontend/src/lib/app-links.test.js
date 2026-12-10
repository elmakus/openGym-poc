import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

const manifest = readFileSync(new URL('../../android/app/src/main/AndroidManifest.xml', import.meta.url), 'utf8')

describe('Android app links', () => {
  it('does not claim retired routine and library links', () => {
    expect(manifest).not.toMatch(/android:path="\/r\/?"/)
    expect(manifest).not.toContain('android:pathPattern="/routines/')
  })
  it('retains existing NFC sticker and app navigation links', () => {
    expect(manifest).toContain('android:pathPrefix="/nfc"')
    expect(manifest).toContain('android:scheme="opengym"')
  })
})
