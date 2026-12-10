// Compatibility for already-paused sessions restored from an older client.
// New workout pauses are not authored. Resuming shifts the start and keeps the
// pause spans so historical durations and forgotten-workout detection stay accurate.

const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : 0)

/** Whether this workout is paused. Only a live one can be: not a past workout logged or edited. */
export const isPaused = A => !!A && num(A.pausedAt) > 0

/** The workout running again at `now`, its start moved on by the pause. Mutates and returns `A`. */
export function resumeLegacyWorkout(A, now = Date.now()) {
  if (!isPaused(A) || A.backfill || A.editingWorkoutId != null) return A
  const held = Math.max(0, now - num(A.pausedAt))
  A.start = num(A.start) + held
  A.pausedMs = num(A.pausedMs) + held
  if (held > 0) A.pauses = [...(Array.isArray(A.pauses) ? A.pauses : []), { from: num(A.pausedAt), to: now }]
  delete A.pausedAt
  return A
}

/** When a workout finished at `end` stopped: at its pause, if it was paused. */
export const stopAt = (A, end) => (isPaused(A) ? Math.min(end, num(A.pausedAt)) : end)

/** The spans this workout stood paused, up to `now` (a pause still running included). */
export function pauseSpans(A, now = Date.now()) {
  const spans = (Array.isArray(A?.pauses) ? A.pauses : [])
    .filter(p => num(p?.from) > 0 && num(p?.to) > num(p?.from))
    .map(p => ({ from: num(p.from), to: num(p.to) }))
  if (isPaused(A) && now > num(A.pausedAt)) spans.push({ from: num(A.pausedAt), to: now })
  return spans
}

/** How much of the time between `a` and `b` the workout stood paused. */
export function pausedBetween(spans, a, b) {
  let ms = 0
  for (const p of spans || []) ms += Math.max(0, Math.min(b, p.to) - Math.max(a, p.from))
  return ms
}
