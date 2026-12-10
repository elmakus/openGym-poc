// The four retired starter plans cannot be newly selected.
import { describe, expect, it } from 'vitest'
import { starterPlanOptions } from './starter.js'

describe('retired away-from-gym starter plans', () => {
  it('offers none of the retired plans', () => {
    const ids = starterPlanOptions().map(o => o.id)
    for (const id of ['home-bw', 'hotel', 'dumbbells', 'bands']) expect(ids).not.toContain(id)
  })
})
