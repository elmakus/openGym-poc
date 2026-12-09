import { beforeEach, describe, expect, it, vi } from 'vitest'

const native = vi.hoisted(() => ({
  request: vi.fn(async () => ({ status: 200, data: '{}' }))
}))

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    isNativePlatform: () => true
  },
  CapacitorHttp: { request: native.request }
}))

const { nativeFetch } = await import('./capacitor-fetch.js')

describe('native transport timeouts', () => {
  beforeEach(() => {
    native.request.mockClear()
  })

  it('keeps Android connection failures short without shortening response reads', async () => {
    await nativeFetch('http://192.168.1.20:3000/api/config', { method: 'GET' })

    expect(native.request).toHaveBeenCalledWith(expect.objectContaining({
      connectTimeout: 30000,
      readTimeout: 40 * 60000
    }))
  })
})
