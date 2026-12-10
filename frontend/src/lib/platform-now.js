// The retained native shell, known at once: 'android' or null.
// Capacitor's native bridge puts window.Capacitor in place before the app's own script runs, so a
// route can decide on the first render, without waiting for the async import lib/mobile.js uses.
export function platformNow () {
  try {
    const p = globalThis.Capacitor?.getPlatform?.()
    return p === 'android' ? p : null
  } catch { return null }
}
