// The retained browser application does not implement shake-to-undo.
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

describe('no shake-to-undo in the browser', () => {
  it('and the page itself never listens for a shake', async () => {
    const { readdirSync, statSync } = await import('node:fs')
    const { join } = await import('node:path')
    const root = fileURLToPath(new URL('..', import.meta.url))
    const hits = []
    const walk = dir => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name)
        if (statSync(p).isDirectory()) { if (!/locales|exercise-names|exercise-desc|instr/.test(name)) walk(p); continue }
        if (!/\.(js|jsx)$/.test(name) || /\.test\./.test(name)) continue
        if (/devicemotion|DeviceMotionEvent/.test(readFileSync(p, 'utf8'))) hits.push(p)
      }
    }
    walk(root)
    expect(hits).toEqual([])
  })
})
