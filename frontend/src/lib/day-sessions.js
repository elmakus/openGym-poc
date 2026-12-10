// Combined daily plan; historical weekApart flags are intentionally ignored.
import { effectiveRoutineIds } from './history.js'
import { queueOf } from './queue.js'
import { todayISO } from './format.js'

export function daySessions(S, iso, today = todayISO()) {
  const ids = effectiveRoutineIds(S, iso, today)
  if (!ids.length) return []
  return [ids]
}

/**
 * Today's sessions with what is done: [{ ids, routines, done }] where `done` is the last workout
 * logged today that covers every routine of the session, else null. A coach-week session is never
 * covered by an earlier workout (the queue only names one it does not count as done yet).
 */
export function daySessionsStatus(S, iso = todayISO()) {
  const logged = (S.workouts || []).filter(w => w.d === iso)
  const queueIds = queueOf(S)?.ids || []
  const covered = id => !queueIds.includes(id) && logged.some(w => (Array.isArray(w.routineIds) ? w.routineIds : [w.routineId]).includes(id))
  return daySessions(S, iso).map(ids => {
    const routines = ids.map(id => (S.routines || []).find(r => r.id === id)).filter(Boolean)
    const doneW = routines.length && routines.every(r => covered(r.id)) ? logged.filter(w => ids.some(id => (Array.isArray(w.routineIds) ? w.routineIds : [w.routineId]).includes(id))).at(-1) || null : null
    return { ids, routines, done: doneW }
  })
}
