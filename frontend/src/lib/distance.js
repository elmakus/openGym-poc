// Read-only display of imported legacy distance records and ordinary pace calculators.
import { KMH_PER_MPH, speedUnitOf } from './speed.js'
import { fmtNum } from './format.js'

/** The distance unit on screen: miles with an mph profile, kilometres otherwise. */
export const distUnitOf = S => (speedUnitOf(S) === 'mph' ? 'mi' : 'km')
export const distLabel = unit => (unit === 'mi' ? 'mi' : 'km')

const round = (v, d) => Math.round(v * 10 ** d) / 10 ** d

/** Kilometres to the unit on screen and back, to ten metres (a hundredth of a mile). */
export const toDist = (km, unit) => (km == null || km === '' || !Number.isFinite(Number(km)) ? km : round(unit === 'mi' ? Number(km) / KMH_PER_MPH : Number(km), 2))

/** A set's distance in km: its own when logged by distance, else speed × time. */
export function distanceKmOf(s) {
  if (Number(s?.km) > 0) return Number(s.km)
  const min = Number(s?.min) || 0, speed = Number(s?.speed) || 0
  return speed > 0 && min > 0 ? speed * min / 60 : 0
}

/** A set's distance, shown: "5 km", "3.1 mi". */
export const fmtDist = (km, unit) => `${fmtNum(toDist(km, unit))} ${distLabel(unit)}`

/** The pace of a set, "6:00 /km": minutes per kilometre or mile. Empty without both numbers. */
export function fmtPace(s, unit) {
  const d = toDist(distanceKmOf(s), unit), min = Number(s?.min) || 0
  if (!(d > 0) || !(min > 0)) return ''
  const sec = Math.round(min * 60 / d)
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} /${distLabel(unit)}`
}

export { speedUnitOf }
