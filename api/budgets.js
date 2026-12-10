/* Per-account read budgets for retained access-audit and admin-data routes. */
import { createWindow } from './rate-limit.js';

const H = 3600000;
export const BUDGETS = {
  'sharing.read': { max: 600, windowMs: H },
  'data.admin': { max: 300, windowMs: H },
};

/** One window per budget. `take(name, key)` is 0 within budget, else the seconds to wait. */
export function createBudgets({ budgets = BUDGETS, now } = {}) {
  const wins = Object.fromEntries(Object.entries(budgets).map(([k, b]) => [k, createWindow({ ...b, ...(now ? { now } : {}) })]));
  const sweep = setInterval(() => { for (const w of Object.values(wins)) w.sweep(); }, 60000);
  sweep.unref?.();
  return {
    take(name, key) {
      const w = wins[name];
      if (!w) throw new Error('unknown budget ' + name);
      return w.take(String(key));
    },
    stop: () => clearInterval(sweep)
  };
}
