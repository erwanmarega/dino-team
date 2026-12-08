import { describe, expect, it } from 'vitest'
import { pickActive, shouldDock } from '../src/composables/useSectionNav.js'

describe('pickActive', () => {
  it('keeps the first section active before any crosses the line', () => {
    expect(pickActive([500, 1400, 2600], 300)).toBe(0)
  })

  it('returns the last section whose top crossed the line', () => {
    expect(pickActive([-1200, 120, 1500], 300)).toBe(1)
    expect(pickActive([-3000, -1800, 300], 300)).toBe(2)
  })

  it('skips missing sections', () => {
    expect(pickActive([-1200, null, -50], 300)).toBe(2)
    expect(pickActive([-1200, null, 900], 300)).toBe(0)
  })
})

describe('shouldDock', () => {
  it('stays at rest while the nav is below its docked spot', () => {
    expect(shouldDock(800, 42, 76)).toBe(false)
  })

  it('docks once the resting spot reaches the docked top', () => {
    expect(shouldDock(118, 42, 76)).toBe(true)
    expect(shouldDock(-400, 42, 76)).toBe(true)
  })
})
