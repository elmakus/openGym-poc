import { describe, expect, it } from 'vitest'
import { youtubeSearchUrl } from './youtube.js'
import { directory } from './integrations.js'

describe('standard build', () => {
  it('offers ordinary network features and file import without an offline flavor', () => {
    expect(youtubeSearchUrl({ n: 'Bench Press' })).toMatch(/youtube\.com/)
    const ids = directory({ mobile: true, platform: 'android', mod: () => true }).flatMap(c => c.cards.map(x => x.id))
    expect(ids).toEqual(expect.arrayContaining(['health-connect', 'hevy', 'files', 'csv']))
    for (const id of ['coach', 'mcp', 'strava', 'calendar', 'webdav', 'opennutrition']) expect(ids).not.toContain(id)
  })
})
