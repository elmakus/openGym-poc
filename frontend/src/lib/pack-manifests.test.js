import { describe, expect, it } from 'vitest'
import { planPacks, drawingsFor } from '../../../scripts/android/make-asset-packs.mjs'
import { EXDB } from './exercises-data.js'
import { PACK_QUALITIES, packId, packDrawingId, clipSources } from './anim-quality.js'
import { gifSrc } from './exercises.js'

/* Play asset packs, planned with synthetic sizes: every exercise resolves in its figure's pack. */
const packs = planPacks({ qualities: PACK_QUALITIES, srcFor: px => `/media/${px}`, sizeOf: () => 100_000 })
const idsOf = p => p.parts.flatMap(part => part.files.map(f => f.id))
const byId = Object.fromEntries(packs.map(p => [p.id, p]))

describe('the packs', () => {
  it('one per quality and figure', () => {
    expect(packs.map(p => p.id).sort()).toEqual(PACK_QUALITIES.flatMap(px => [packId(px, 'female'), packId(px, 'male')]).sort())
    expect(packs).toHaveLength(10)
  })
  it('every catalogue exercise is in its figure’s pack, at every quality', () => {
    for (const px of PACK_QUALITIES) {
      for (const figure of ['male', 'female']) {
        const ids = new Set(idsOf(byId[packId(px, figure)]))
        for (const ex of EXDB) expect(ids.has(packDrawingId(ex, figure)), `${ex.id} ${figure} ${px}`).toBe(true)
      }
    }
  })
  it('exercises drawn once are in both packs; a twin only in its own figure’s', () => {
    const male = new Set(drawingsFor(EXDB, 'male')), female = new Set(drawingsFor(EXDB, 'female'))
    let once = 0, twins = 0
    for (const ex of EXDB) {
      if (!ex.fv && !ex.mv) { once++; expect(male.has(ex.id) && female.has(ex.id), ex.id).toBe(true) }
      if (ex.fv) { twins++; expect(female.has(ex.fv)).toBe(true); expect(male.has(ex.fv), ex.fv + ' is a female drawing').toBe(false) }
    }
    expect(once).toBeGreaterThan(4000)
    expect(twins).toBeGreaterThan(900)
    expect([...male].filter(id => female.has(id)).length).toBeGreaterThan(4000)
  })
  it('the app’s path into an installed pack matches the Android pack drawing', () => {
    const p = byId['anim-720-female']
    const dest = new Set(idsOf(p).map(id => `${p.id}/${id}.webp`))
    const base = 'http://localhost/_capacitor_file_/x'
    for (const ex of EXDB.slice(0, 500)) {
      const src = clipSources({ ex, figure: 'female', choice: 720, installed: { [p.id]: base + '/anim-720-female' }, builtin: gifSrc(ex, 'female') }).sources[0]
      expect(dest.has(src.slice(base.length + 1)), ex.id).toBe(true)
    }
  })
})

describe('the pack files', () => {
  it('lists each file once per pack, and names files only by drawing id', () => {
    for (const p of packs) {
      const ids = idsOf(p)
      expect(new Set(ids).size).toBe(ids.length)
      expect(ids.every(id => /^\d{4,5}$/.test(id)), p.id).toBe(true)
    }
  })
})
