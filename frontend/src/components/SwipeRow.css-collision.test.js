// The swipe panes of every set row, routine and list item are `.swpane.del` and `.swpane.cp`. The
// No stylesheet may give the pane modifiers a rule of their own.
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

const strip = f => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const sheets = () => {
  const src = resolve(process.cwd(), 'src')
  const out = readdirSync(src).filter(f => f.endsWith('.css')).map(f => resolve(src, f))
  for (const d of ['views', 'components']) for (const f of readdirSync(resolve(src, d))) if (f.endsWith('.css')) out.push(resolve(src, d, f))
  return out
}

describe('the swipe panes keep their class names to themselves', () => {
  it('no stylesheet has a bare .cp or .del rule', () => {
    for (const f of sheets()) {
      const css = strip(f)
      // A selector list entry that is exactly `.cp` or `.del` (not `.swpane.cp`, not `.cp-ring`).
      const bare = css.match(/(^|[{},])\s*\.(cp|del)\s*(?=[{,])/m)
      expect(bare, `${f} has a rule for a bare swipe-pane class`).toBeNull()
    }
  })
})
