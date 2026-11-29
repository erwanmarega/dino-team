import { describe, expect, it } from 'vitest'
import { INTERIOR_RATIO } from '../src/assets/scenes'
import {
  BACK_MS,
  FIT_H,
  FIT_W,
  FLY_MS,
  cropAspect,
  cropStyle,
  fitInto,
  flyAnimation,
  returnAnimation,
  toBox,
} from '../src/composables/itemFlight.js'

const product = (crop) => ({ crop })
const lastTransform = (a) => a.keyframes[a.keyframes.length - 1].transform
const translate = (t) => t.match(/^translate3d\((-?[\d.e-]+)px, (-?[\d.e-]+)px/).slice(1).map(Number)
const scale = (t) => Number(t.match(/scale\(([^)]+)\)$/)[1])

describe('cropAspect', () => {
  it('multiplies the crop ratio by the interior photo ratio', () => {
    expect(cropAspect(product({ x: 0, y: 0, w: 20, h: 40 }))).toBeCloseTo(0.5 * INTERIOR_RATIO)
  })
  it('equals the photo ratio for a full crop', () => {
    expect(cropAspect(product({ x: 0, y: 0, w: 100, h: 100 }))).toBeCloseTo(INTERIOR_RATIO)
  })
})

describe('cropStyle', () => {
  it('scales the background by 100/w and 100/h and positions it', () => {
    const s = cropStyle(product({ x: 10, y: 20, w: 50, h: 40 }), '/a.webp')
    expect(s.backgroundImage).toBe('url("/a.webp")')
    expect(s.backgroundSize).toBe('200% 250%')
    expect(s.backgroundPosition).toBe(`${(10 / 50) * 100}% ${(20 / 60) * 100}%`)
    expect(s.backgroundRepeat).toBe('no-repeat')
  })
  it('pins to 0% on an axis spanning the full 100%', () => {
    const s = cropStyle(product({ x: 0, y: 0, w: 100, h: 100 }), 'x')
    expect(s.backgroundSize).toBe('100% 100%')
    expect(s.backgroundPosition).toBe('0% 0%')
  })
  it('handles one full axis independently', () => {
    const s = cropStyle(product({ x: 0, y: 25, w: 100, h: 50 }), 'x')
    expect(s.backgroundPosition).toBe('0% 50%')
  })
  it('reaches 100% when the crop touches the far edge', () => {
    const s = cropStyle(product({ x: 80, y: 60, w: 20, h: 40 }), 'x')
    expect(s.backgroundPosition).toBe('100% 100%')
  })
})

describe('toBox', () => {
  it('keeps only left/top/width/height', () => {
    expect(toBox({ left: 1, top: 2, width: 3, height: 4, right: 9, bottom: 9 })).toEqual({
      left: 1, top: 2, width: 3, height: 4,
    })
  })
})

describe('fitInto', () => {
  const rect = { left: 100, top: 50, width: 400, height: 300 }
  it('is limited by width for a wide aspect', () => {
    const b = fitInto(rect, 4)
    expect(b.width).toBeCloseTo(400 * FIT_W)
    expect(b.height).toBeCloseTo(b.width / 4)
  })
  it('is limited by height for a tall aspect', () => {
    const b = fitInto(rect, 0.5)
    expect(b.height).toBeCloseTo(300 * FIT_H)
    expect(b.width).toBeCloseTo(b.height * 0.5)
  })
  it('keeps the aspect ratio and stays centred in the rect', () => {
    for (const aspect of [0.3, 1, 2.5]) {
      const b = fitInto(rect, aspect)
      expect(b.width / b.height).toBeCloseTo(aspect)
      expect(b.left + b.width / 2).toBeCloseTo(rect.left + rect.width / 2)
      expect(b.top + b.height / 2).toBeCloseTo(rect.top + rect.height / 2)
      expect(b.width).toBeLessThanOrEqual(rect.width * FIT_W + 1e-9)
      expect(b.height).toBeLessThanOrEqual(rect.height * FIT_H + 1e-9)
    }
  })
})

describe('flyAnimation / returnAnimation', () => {
  const from = { left: 10, top: 20, width: 100, height: 50 }
  const to = { left: 310, top: 120, width: 250, height: 125 }

  it.each([
    ['flyAnimation', flyAnimation, FLY_MS],
    ['returnAnimation', returnAnimation, BACK_MS],
  ])('%s ends on the target centre with scale to.width/from.width', (_n, fn, ms) => {
    const a = fn(from, to)
    expect(a.keyframes).toHaveLength(3)
    expect(a.options.duration).toBe(ms)
    expect(a.options.fill).toBe('forwards')
    const [x, y] = translate(lastTransform(a))
    expect(x).toBeCloseTo(to.left + to.width / 2 - (from.left + from.width / 2))
    expect(y).toBeCloseTo(to.top + to.height / 2 - (from.top + from.height / 2))
    expect(scale(lastTransform(a))).toBeCloseTo(2.5)
  })

  it('returnAnimation starts from the identity pose', () => {
    expect(returnAnimation(from, to).keyframes[0].transform).toContain('scale(1)')
  })

  it('shrinks when returning to a smaller rectangle', () => {
    expect(scale(lastTransform(returnAnimation(to, from)))).toBeCloseTo(0.4)
  })

  it('uses the same transform function list in every keyframe (interpolable)', () => {
    const names = (t) => t.match(/[a-zA-Z0-9]+(?=\()/g).join()
    for (const a of [flyAnimation(from, to), returnAnimation(from, to)]) {
      const set = new Set(a.keyframes.map((k) => names(k.transform)))
      expect(set.size).toBe(1)
    }
  })
})
