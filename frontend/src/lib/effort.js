// Historical ratings and failure marks used by the recovery model.
import { isFailureSet } from './workout-model.js'

export const HARD_RIR = 3
/**
 * A set's effort in RIR, or null when it was never rated. 0 is a rating, not "empty". A set
 * marked as taken to failure (workout-model isFailureSet) is RIR 0 by definition, so it reads as
 * one when nothing was rated; a rating typed in by hand still wins, it is the more exact of the two.
 */
export const rirOf = s =>
  !s ? null : s.rir != null ? s.rir : s.rpe != null ? 10 - s.rpe : isFailureSet(s) ? 0 : null
