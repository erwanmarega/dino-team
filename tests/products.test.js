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

  it('has a model path that is empty or a /models/*.glb file', () => {
    for (const p of products) {
      expect(typeof p.model).toBe('string')
      if (p.model !== '') expect(p.model).toMatch(/^\/models\/[a-z0-9-]+\.glb$/)
    }
  })

  it('has a hotspot inside (or within 5% of) its crop rectangle', () => {
    const m = 5
    for (const { spot, crop } of products) {
      expect(spot.x).toBeGreaterThanOrEqual(crop.x - m)
      expect(spot.x).toBeLessThanOrEqual(crop.x + crop.w + m)
      expect(spot.y).toBeGreaterThanOrEqual(crop.y - m)
      expect(spot.y).toBeLessThanOrEqual(crop.y + crop.h + m)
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

describe('previewItems', () => {
  it('only references existing products and has unique nums', async () => {
    const { previewItems } = await import('../src/data/products.js')
    expect(previewItems.length).toBeGreaterThanOrEqual(3)
    expect(previewItems.length).toBeLessThanOrEqual(4)
    for (const item of previewItems) {
      expect(item).toBeTruthy()
      expect(item.category).toBeTruthy()
    }
    expect(new Set(previewItems.map((p) => p.num)).size).toBe(previewItems.length)
  })
})
