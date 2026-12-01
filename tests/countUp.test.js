import { describe, it, expect } from 'vitest'
import { easeOutCubic, formatCount } from '../src/directives/countUp'

describe('formatCount', () => {
  it('formats with decimals and suffix', () => {
    expect(formatCount(5, { suffix: '/5' })).toBe('5/5')
    expect(formatCount(4.857, { decimals: 1 })).toBe('4.9')
    expect(formatCount(0, { decimals: 1, suffix: '%' })).toBe('0.0%')
  })
  it('works without options', () => {
    expect(formatCount(12)).toBe('12')
  })
})

describe('easeOutCubic', () => {
  it('hits the bounds and clamps', () => {
    expect(easeOutCubic(0)).toBe(0)
    expect(easeOutCubic(1)).toBe(1)
    expect(easeOutCubic(2)).toBe(1)
    expect(easeOutCubic(-1)).toBe(0)
  })
  it('is ease-out (fast start)', () => {
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5)
  })
})
