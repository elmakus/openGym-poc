// Validate legacy profile-picture metadata for lossless backup/restore only.
import { normalizeMediaRef } from './media-refs.js'

const AVATAR_PRESETS = [
  { id: 'lifter', icon: 'figureStrength', emoji: '🏋️' },
  { id: 'arm', icon: 'arm', emoji: '💪' },
  { id: 'kettlebell', icon: 'kettlebell', emoji: '🔔' },
  { id: 'runner', icon: 'figureRun', emoji: '🏃' },
  { id: 'flame', icon: 'flame', emoji: '🔥' },
  { id: 'bolt', icon: 'bolt', emoji: '⚡' },
  { id: 'rocket', icon: 'rocket', emoji: '🚀' },
  { id: 'crown', icon: 'crown', emoji: '👑' },
  { id: 'heart', icon: 'heart', emoji: '❤️' },
  { id: 'moon', icon: 'moon', emoji: '🌙' },
  { id: 'smile', icon: 'smile', emoji: '🙂' },
  { id: 'trophy', icon: 'trophy', emoji: '🏆' }
]
const PRESET = Object.fromEntries(AVATAR_PRESETS.map(p => [p.id, p]))

/** Legacy profile picture: { type: 'photo', m } | { type: 'preset', ...preset } | null. */
function avatarOf (S) {
  const a = S && typeof S === 'object' ? S.avatar : null
  if (!a || typeof a !== 'object' || Array.isArray(a)) return null
  if (a.m) {
    const m = normalizeMediaRef(a.m)
    return m && m.kind === 'image' ? { type: 'photo', m } : null
  }
  if (typeof a.preset === 'string' && PRESET[a.preset]) return { type: 'preset', ...PRESET[a.preset] }
  return null
}

/** A backup's avatar through the same gate as everywhere else (lib/backup-media.js); mutates. */
export function sanitizeAvatar (state) {
  if (!state || typeof state !== 'object' || !('avatar' in state)) return state
  const a = avatarOf(state)
  if (!a) delete state.avatar
  else state.avatar = a.type === 'photo' ? { m: a.m } : { preset: a.id }
  return state
}
