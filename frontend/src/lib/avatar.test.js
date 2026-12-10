import { describe, it, expect } from 'vitest'
import { sanitizeAvatar } from './avatar.js'
import { referencedHashes, uploadableFiles, keptHashes } from './media-refs.js'
import { stampEdits, mergeStates } from './sync-merge.js'
import { exportBackupZip, readBackupFile, storeBackupMedia } from './backup-media.js'
import { createMediaStore, memoryBackend } from './media-store.js'
import { sha256Hex } from './sha256.js'
import { bytes, webpVp8 } from './media-samples.test-util.js'

const H = c => c.repeat(64)
const ref = (hash = H('a'), extra = {}) => ({ kind: 'image', hash, mime: 'image/webp', size: 12000, width: 256, height: 256, at: 5, ...extra })

describe('the avatar syncs as a hash', () => {
  it('is a referenced file, kept here, and uploaded only to a server that keeps avatars', () => {
    const S = { avatar: { m: ref(H('b')) }, customEx: [{ id: 'c', media: ref(H('c'), { mime: 'image/jpeg' }) }] }
    expect([...referencedHashes(S)]).toContain(H('b'))
    expect(keptHashes(S).has(H('b'))).toBe(true)
    expect(uploadableFiles(S).map(f => f.hash)).toEqual([H('c'), H('b')])
    expect(uploadableFiles(S, { avatar: false }).map(f => f.hash)).toEqual([H('c')])
    expect([...referencedHashes({ avatar: { preset: 'flame' } })]).toEqual([])
  })

  it('the picture set last wins a merge, and a removal stays removed', () => {
    const base = { _ts: 1, unit: 'kg', workouts: [], routines: [] }
    const phone = stampEdits(base, { ...base, _ts: 10, avatar: { m: ref(H('d')) } }, 100)
    const laptop = stampEdits(base, { ...base, _ts: 20, avatar: { preset: 'crown' } }, 50)
    expect(mergeStates(phone, laptop).avatar).toEqual({ m: ref(H('d')) })
    expect(mergeStates(laptop, phone).avatar).toEqual({ m: ref(H('d')) })
    const cleared = stampEdits(phone, { ...phone, _ts: 30, avatar: undefined }, 200)
    delete cleared.avatar
    expect(mergeStates(cleared, phone).avatar).toBeUndefined()
    expect(mergeStates(phone, cleared).avatar).toBeUndefined()
  })
})

describe('the avatar in a backup', () => {
  it('goes out with the photos and comes back as a pending file under its hash', async () => {
    const from = createMediaStore(memoryBackend())
    const pic = webpVp8(256, 256)
    const m = { ...ref(await sha256Hex(pic)), size: pic.length }
    await from.put(m.hash, new Blob([pic], { type: 'image/webp' }), { mime: 'image/webp' })
    const S = { unit: 'kg', workouts: [], routines: [], bodyweight: [], avatar: { m } }
    const zip = await exportBackupZip(S, { media: from })
    expect(zip.included).toBe(1)

    const to = createMediaStore(memoryBackend())
    const read = await readBackupFile(new File([zip.blob], 'b.zip'))
    expect(read.state.avatar).toEqual({ m })
    expect(read.files.map(f => f.hash)).toEqual([m.hash])
    expect(await storeBackupMedia(read.files, { media: to })).toEqual({ stored: 1, skipped: 0 })
    const rec = await to.get(m.hash)
    expect(rec.pending).toBe(true)
    expect(new Uint8Array(await rec.blob.arrayBuffer())).toEqual(pic)
  })

  it('a malformed avatar in a backup is dropped, a preset kept', async () => {
    const bad = { unit: 'kg', workouts: [], routines: [], avatar: { m: { hash: '../../etc', mime: 'text/html' } } }
    expect((await readBackupFile(new File([JSON.stringify(bad)], 'b.json'))).state.avatar).toBeUndefined()
    expect(sanitizeAvatar({ avatar: { preset: 'moon', junk: 1 } }).avatar).toEqual({ preset: 'moon' })
  })

  it('a sound of one\'s own comes back from the zip too (it was exported, then skipped on import)', async () => {
    const from = createMediaStore(memoryBackend())
    const wav = bytes('RIFF', [36 + 8, 0, 0, 0], 'WAVE', 'fmt ', [16, 0, 0, 0], [1, 0, 1, 0], [0x22, 0x56, 0, 0], [0x44, 0xac, 0, 0], [2, 0, 16, 0], 'data', [8, 0, 0, 0], new Uint8Array(8))
    const m = { kind: 'audio', hash: await sha256Hex(wav), mime: 'audio/wav', size: wav.length, width: 1, height: 1, dur: 0.1, at: 1 }
    await from.put(m.hash, new Blob([wav], { type: 'audio/wav' }), { mime: 'audio/wav' })
    const S = { unit: 'kg', workouts: [], routines: [], bodyweight: [], sounds: [{ id: 's1', name: 'Gong', m }] }
    const zip = await exportBackupZip(S, { media: from })
    const read = await readBackupFile(new File([zip.blob], 'b.zip'))
    const to = createMediaStore(memoryBackend())
    expect(await storeBackupMedia(read.files, { media: to })).toEqual({ stored: 1, skipped: 0 })
    expect(await to.has(m.hash)).toBe(true)
  })
})
