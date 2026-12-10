// Legacy resistance-band records: validation, labels and CSV round trips only.
import { t } from './i18n-core.js'

export const MAX_BANDS = 12
export const MAX_SET_BANDS = 4
export const BAND_NAME_MAX = 24
// A band's level or strength as its maker prints it ("Level 3", "Heavy", "X-Heavy"), optional,
// beside or instead of a colour (TestFlight 11-08: "choose band colour, or level"). A band can be
// called by its level alone: name it "Level 3" and leave the colour grey.
export const BAND_LEVEL_MAX = 16

// The swatches the band editor offers, roughly how band makers colour them light to heavy.
export const BAND_COLORS = ['#f2c94c', '#f2994a', '#eb5757', '#27ae60', '#2f80ed', '#9b51e0', '#333333', '#8d8d8d']

const isMap = v => !!v && typeof v === 'object' && !Array.isArray(v)
const okId = v => typeof v === 'string' && /^[\w.-]{1,40}$/.test(v) && !(v in Object.prototype)
const okColor = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)

/** One band as stored, or null for something that is not one (a synced or imported list is data). */
export function cleanBand(b) {
  if (!isMap(b) || !okId(b.id)) return null
  const name = typeof b.name === 'string' ? b.name.trim().slice(0, BAND_NAME_MAX) : ''
  if (!name) return null
  const out = { id: b.id, name, color: okColor(b.color) ? b.color.toLowerCase() : BAND_COLORS[0] }
  const kg = Number(b.kg)
  if (Number.isFinite(kg) && kg > 0 && kg <= 500) out.kg = Math.round(kg * 100) / 100
  const level = typeof b.level === 'string' ? b.level.trim().slice(0, BAND_LEVEL_MAX) : ''
  if (level && level.toLocaleLowerCase() !== name.toLocaleLowerCase()) out.level = level
  return out
}

/** What a chip says for a band: "Red · Heavy", or just the name. */
export const bandLabel = b => (b?.level ? `${b.name} · ${b.level}` : b?.name || '')

/** A list of bands, each id once, at most MAX_BANDS. */
export function cleanBands(list) {
  const seen = new Set()
  const out = []
  for (const b of Array.isArray(list) ? list : []) {
    const c = cleanBand(b)
    if (!c || seen.has(c.id)) continue
    seen.add(c.id)
    out.push(c)
    if (out.length >= MAX_BANDS) break
  }
  return out
}

/** The profile's bands, lightest first. */
export const bandsOf = S => cleanBands(S?.bands)

/** A fresh id for a new band that none of `list` has. */
export function newBandId(list, now = Date.now()) {
  const have = new Set((list || []).map(b => b.id))
  let n = now
  while (have.has('b-' + n.toString(36))) n++
  return 'b-' + n.toString(36)
}

/** The bands a set was done with, by id, in the order they were picked. Empty for a plain set. */
export function setBandsOf(set) {
  const v = isMap(set) ? set.bands : null
  if (!Array.isArray(v)) return []
  return [...new Set(v.filter(okId))].slice(0, MAX_SET_BANDS)
}

// The bands the app knows of right now, for the readers that get a set but no state (the set
// line in history.js, the text export). App.jsx keeps it up to date (setKnownBands).
let known = []
let knownFrom = null
export function setKnownBands(list) {
  if (list === knownFrom) return
  knownFrom = list
  known = cleanBands(list)
}
export const knownBands = () => known

const byId = list => new Map((list || []).map(b => [b.id, b]))

/** "Red + Yellow": the set's bands by name, a band since deleted as "band". */
export function bandText(ids, list = known) {
  const m = byId(list)
  return (ids || []).map(id => m.get(id)?.name || t('band')).join(' + ')
}

/** The CSV cell for a set's bands: names joined by " + ", empty without any. */
export function bandsCell(set, list = known) {
  const ids = setBandsOf(set)
  return ids.length ? bandText(ids, list) : ''
}

/**
 * A CSV cell back into band ids, matching names to `list` (case and spaces aside). A name that is
 * not there yet becomes a new band, returned in `added` for the importer to keep.
 */
export function bandsFromCell(text, list, now = Date.now()) {
  const bands = cleanBands(list)
  const names = String(text || '').split('+').map(s => s.trim()).filter(Boolean).slice(0, MAX_SET_BANDS)
  const ids = [], added = []
  const key = s => s.toLocaleLowerCase().replace(/\s+/g, ' ')
  for (const name of names) {
    let b = [...bands, ...added].find(x => key(x.name) === key(name))
    if (!b && bands.length + added.length < MAX_BANDS) {
      b = cleanBand({ id: newBandId([...bands, ...added], now + added.length), name, color: BAND_COLORS[(bands.length + added.length) % BAND_COLORS.length] })
      if (b) added.push(b)
    }
    if (b && !ids.includes(b.id)) ids.push(b.id)
  }
  return { ids, added }
}
