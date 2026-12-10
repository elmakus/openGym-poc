// The pairing file holds the Android app's session token and is excluded by name from backups
// and transfers (android-backup.test.js). Unsupported native shells must not touch it.
import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({ files: new Map(), platform: 'ios', stats: [] }))
vi.mock('@capacitor/core', () => ({ Capacitor: { getPlatform: () => h.platform } }))
vi.mock('@capacitor/filesystem', () => ({
  Directory: { Data: 'DATA', LibraryNoCloud: 'LIBRARY_NO_CLOUD' },
  Encoding: { UTF8: 'utf8' },
  Filesystem: {
    readFile: async ({ path, directory }) => {
      const k = directory + '/' + path
      if (!h.files.has(k)) throw new Error('File does not exist')
      return { data: h.files.get(k) }
    },
    writeFile: async ({ path, directory, data }) => { h.files.set(directory + '/' + path, data) },
    deleteFile: async ({ path, directory }) => { h.files.delete(directory + '/' + path) },
    stat: async ({ path, directory }) => { h.stats.push(directory + '/' + path); return {} },
  },
}))

let M
beforeEach(async () => {
  h.files.clear(); h.stats.length = 0; h.platform = 'ios'
  vi.resetModules()
  vi.stubEnv('VITE_MOBILE', '1')
  M = await import('./mobile.js')
})

const PAIRED = { mode: 'remote', base: 'https://gym.example', token: 'tok', user: { id: 'u1' } }

describe('the pairing file', () => {
  it('does not read, write or migrate existing pairing data on unsupported platforms', async () => {
    expect(M.MOBILE).toBe(true)
    h.files.set('DATA/opengym-remote.json', JSON.stringify(PAIRED))
    h.files.set('LIBRARY_NO_CLOUD/opengym-remote.json', JSON.stringify(PAIRED))
    const before = [...h.files.entries()]
    expect(await M.loadRemoteFile()).toBeNull()
    await M.saveRemoteFile({ mode: 'local' })
    expect([...h.files.entries()]).toEqual(before)
    expect(h.stats).toEqual([])
  })

  it('on Android with no saved pairing is still "never decided"', async () => {
    h.platform = 'android'
    expect(await M.loadRemoteFile()).toBeNull()
  })

  it('on Android stays where its backup rules exclude it', async () => {
    h.platform = 'android'
    await M.saveRemoteFile(PAIRED)
    expect([...h.files.keys()]).toEqual(['DATA/opengym-remote.json'])
    expect(h.stats).toEqual([])
    expect(await M.loadRemoteFile()).toEqual(PAIRED)
  })
})
