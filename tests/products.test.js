import { describe, expect, it } from 'vitest'
import { products } from '../src/data/products.js'

describe('products', () => {
  it('has 6 products', () => {
    expect(products).toHaveLength(6)
  })

  it('has unique nums', () => {
    expect(new Set(products.map((p) => p.num)).size).toBe(products.length)
  })

  it('has a category and a spot within 0-100% on every product', () => {
    for (const p of products) {
      expect(p.category).toBeTruthy()
      for (const axis of ['x', 'y']) {
        expect(p.spot[axis]).toBeGreaterThanOrEqual(0)
        expect(p.spot[axis]).toBeLessThanOrEqual(100)
      }
    }
  })

  it('has a crop rectangle inside the interior photo on every product', () => {
    for (const p of products) {
      for (const k of ['x', 'y', 'w', 'h']) expect(typeof p.crop[k]).toBe('number')
      expect(p.crop.w).toBeGreaterThan(0)
      expect(p.crop.h).toBeGreaterThan(0)
      expect(p.crop.x + p.crop.w).toBeLessThanOrEqual(100)
      expect(p.crop.y + p.crop.h).toBeLessThanOrEqual(100)
    }
  })

  it('lists categories in the expected order', () => {
    expect(products.map((p) => p.category)).toEqual([
      'T-shirts',
      'Joggings',
      'Pulls',
      'Shorts',
      'Tapis',
      'Élastiques de muscu',
    ])
  })
})
