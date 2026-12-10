// Historical recovery-session records: read-only display and safe compatibility.
import { NOTE_MAX } from './history.js'

export const RECOVERY_KINDS = ['sauna', 'cold', 'massage', 'stretch', 'walk', 'other']
export const RECOVERY_LABEL = { sauna: 'Sauna', cold: 'Ice bath', massage: 'Massage', stretch: 'Mobility', walk: 'Easy walk', other: 'Other recovery' }
export const RECOVERY_ICON = { sauna: 'flame', cold: 'snowflake', massage: 'heart', stretch: 'stretch', walk: 'steps', other: 'sparkles' }
export const RECOVERY_MIN_MAX = 600

const isMap = v => !!v && typeof v === 'object' && !Array.isArray(v)
const ISO = /^\d{4}-\d{2}-\d{2}$/

/** One stored entry read back: { d, kind, min, note } or null for a cleared or broken one. */
export function readRecovery(entry) {
  if (!isMap(entry) || !ISO.test(String(entry.d || ''))) return null
  const kind = RECOVERY_KINDS.includes(entry.kind) ? entry.kind : 'other'
  const min = Math.round(Number(entry.min))
  if (!Number.isFinite(min) || min < 1) return null
  const note = typeof entry.note === 'string' ? entry.note.trim().slice(0, NOTE_MAX) : ''
  return { d: entry.d, kind, min: Math.min(RECOVERY_MIN_MAX, min), ...(note ? { note } : {}) }
}

/** Every recovery session, newest day first, as { id, d, kind, min, note? }. */
export function recoverySessionsOf(S) {
  const map = isMap(S?.recoverySessions) ? S.recoverySessions : {}
  const out = []
  for (const [id, e] of Object.entries(map)) {
    const r = readRecovery(e)
    if (r) out.push({ id, ...r, _ts: Number(e._ts) || 0 })
  }
  return out.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : b._ts - a._ts))
}
