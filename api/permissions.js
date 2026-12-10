/* Explicit, per-request administrative data-view authorization. */
const NO = (reason, status = 403) => ({ ok: false, level: 'off', reason, status });
const YES = (level = 'apply', via = null) => ({ ok: true, level, reason: null, status: 200, via });

export function createPermissions({ userById, isAdmin, flags = () => ({}) }) {
  function can(actor, action, subject = {}) {
    if (!actor) return NO('signed-out', 401);
    if (actor.disabled) return NO('disabled', 401);
    const f = flags();
    switch (action) {
      case 'admin:data-view': {
        if (!isAdmin(actor)) return NO('forbidden');
        if (!f.adminDataView) return NO('data-view-off');
        // A disabled profile too: disabling one is exactly when an operator may need to look.
        return userById(subject?.memberId) ? YES('view', 'admin') : NO('not-found', 404);
      }
    }
    return NO('unknown-action', 400);
  }
  return { can };
}
