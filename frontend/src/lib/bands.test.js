import { describe, expect, it } from 'vitest'
import { cleanBands, setBandsOf, bandText, bandsCell, bandsFromCell, newBandId, MAX_SET_BANDS, cleanBand, bandLabel } from './bands.js'

// Reddit: "15 reps with red", the bands of each set by colour, light to heavy.
const LIST = [
  { id: 'y', name: 'Yellow', color: '#f2c94c', kg: 5 },
  { id: 'r', name: 'Red', color: '#eb5757', kg: 10 },
  { id: 'g', name: 'Green', color: '#27ae60', kg: 15 },
]

describe('the band list', () => {
  it('keeps real bands only, each id once', () => {
    const out = cleanBands([...LIST, { id: 'y', name: 'Again' }, { id: 'x' }, null, { id: 'constructor', name: 'Proto' }, { id: 'p', name: '  Purple  ', color: 'nope', kg: -3 }])
    expect(out.map(b => b.id)).toEqual(['y', 'r', 'g', 'p'])
    expect(out[3]).toEqual({ id: 'p', name: 'Purple', color: '#f2c94c' })
  })

  it('new ids for historical CSV import never clash', () => {
    const id = newBandId([{ id: 'b-' + (1000).toString(36) }], 1000)
    expect(id).not.toBe('b-' + (1000).toString(36))
  })
})

describe('bands on a set', () => {
  it('never holds more than a few at once, nor junk', () => {
    expect(setBandsOf({ bands: ['a', 'b', 'c', 'd', 'e'] })).toHaveLength(MAX_SET_BANDS)
    expect(setBandsOf({ bands: ['a', 'a', 7, '__proto__x', ''] })).toEqual(['a', '__proto__x'])
  })

  it('reads "Red + Yellow", a deleted band as "band"', () => {
    expect(bandText(['r', 'y'], LIST)).toBe('Red + Yellow')
    expect(bandText(['gone'], LIST)).toBe('band')
  })
})

describe('the CSV column', () => {
  it('writes names and reads them back, new names as new bands', () => {
    expect(bandsCell({ bands: ['r', 'y'] }, LIST)).toBe('Red + Yellow')
    expect(bandsCell({}, LIST)).toBe('')
    const back = bandsFromCell('red + Yellow + Mint', LIST, 5000)
    expect(back.ids.slice(0, 2)).toEqual(['r', 'y'])
    expect(back.added).toHaveLength(1)
    expect(back.added[0].name).toBe('Mint')
    expect(back.ids[2]).toBe(back.added[0].id)
    expect(bandsFromCell('', LIST)).toEqual({ ids: [], added: [] })
  })
})

describe('a band by level (TestFlight 11-08)', () => {
  it('keeps a level beside the colour, trimmed, and drops one that only repeats the name', () => {
    expect(cleanBand({ id: 'b1', name: 'Red', color: '#eb5757', level: '  Heavy ' })).toMatchObject({ level: 'Heavy' })
    expect(cleanBand({ id: 'b2', name: 'Level 3', color: '#8d8d8d', level: 'level 3' }).level).toBeUndefined()
    expect(bandLabel({ name: 'Red', level: 'Heavy' })).toBe('Red · Heavy')
    expect(bandLabel({ name: 'Level 3' })).toBe('Level 3')
  })
})
