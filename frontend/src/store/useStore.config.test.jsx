// @vitest-environment happy-dom
// Public config is cached, refreshed on demand and coalesced across callers.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../lib/api.js', () => ({ api: vi.fn() }))

import { api } from '../lib/api.js'
import { useStore } from './useStore.js'

beforeEach(() => { api.mockReset(); useStore.setState({ config: null }) })
afterEach(() => { useStore.setState({ config: null }) })

describe('server config', () => {
  it('loadConfig fetches once and then answers from the cache', async () => {
    api.mockResolvedValue({ invite_only: true, allow_guest: false, media: { imageMB: 2 } })
    expect(await useStore.getState().loadConfig()).toEqual({ invite_only: true, allow_guest: false, media: { imageMB: 2 } })
    expect(await useStore.getState().loadConfig()).toMatchObject({ media: { imageMB: 2 } })
    expect(api).toHaveBeenCalledTimes(1)
    expect(api).toHaveBeenCalledWith('/api/config')
  })

  it('refreshConfig always asks the server for changed public flags', async () => {
    api.mockResolvedValueOnce({ invite_only: true, allow_guest: false })
    await useStore.getState().loadConfig()
    expect(useStore.getState().config.media).toBeUndefined()

    api.mockResolvedValueOnce({ invite_only: true, allow_guest: false, media: { imageMB: 2 } })
    await useStore.getState().refreshConfig()
    expect(useStore.getState().config.media.imageMB).toBe(2)
    expect(api).toHaveBeenCalledTimes(2)
  })

  it('signing in does not re-fetch a cached public config', async () => {
    localStorage.clear()
    api.mockResolvedValueOnce({ invite_only: false, allow_guest: true })
    await useStore.getState().loadConfig()
    useStore.getState().setUser({ id: 'u1', name: 'A' })
    expect(api).toHaveBeenCalledTimes(1)
    useStore.setState({ user: null })
    localStorage.clear()
  })

  it('two callers asking at once make one request', async () => {
    api.mockResolvedValue({ invite_only: false, allow_guest: true })
    const [a, b] = await Promise.all([useStore.getState().refreshConfig(), useStore.getState().refreshConfig()])
    expect(api).toHaveBeenCalledTimes(1)
    expect(a).toEqual(b)

    // The next caller gets a fresh answer.
    await useStore.getState().refreshConfig()
    expect(api).toHaveBeenCalledTimes(2)
  })

  it('an unreachable server leaves the cached config alone', async () => {
    useStore.setState({ config: { media: { imageMB: 2 } } })
    api.mockRejectedValueOnce(new Error('offline'))
    expect(await useStore.getState().refreshConfig()).toBeNull()
    expect(useStore.getState().config.media.imageMB).toBe(2)
  })
})
