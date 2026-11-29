// Helpers for the "item comes out of the shelf" effect of CabinInterior:
// crop geometry + Web Animations keyframes. No Vue state in here.
import { INTERIOR_RATIO } from '../assets/scenes'

// Tuning: timings (ms) and easing of the flight
export const LIFT_MS = 250
export const FLY_MS = 650
export const BACK_MS = 450
export const FLY_EASING = 'cubic-bezier(0.2, 0.8, 0.2, 1)'
// Share of the photo slot the 3D object may fill (kept in sync with ProductObject.vue CSS vars)
export const FIT_W = 0.88
export const FIT_H = 0.78

const PERSPECTIVE = '1200px'

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Width / height of the crop as displayed (the interior photo is not square). */
export function cropAspect(product) {
  return (product.crop.w / product.crop.h) * INTERIOR_RATIO
}

/** Inline style that shows only the crop rectangle of the interior photo. */
export function cropStyle(product, src) {
  const { x, y, w, h } = product.crop
  const posX = w >= 100 ? 0 : (x / (100 - w)) * 100
  const posY = h >= 100 ? 0 : (y / (100 - h)) * 100
  return {
    backgroundImage: `url("${src}")`,
    backgroundSize: `${(100 / w) * 100}% ${(100 / h) * 100}%`,
    backgroundPosition: `${posX}% ${posY}%`,
    backgroundRepeat: 'no-repeat',
  }
}

export function toBox(rect) {
  return { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
}

/** Largest box of the given aspect ratio that fits (contain) in `rect`, centred. */
export function fitInto(rect, aspect) {
  const width = Math.min(rect.width * FIT_W, rect.height * FIT_H * aspect)
  const height = width / aspect
  return {
    left: rect.left + (rect.width - width) / 2,
    top: rect.top + (rect.height - height) / 2,
    width,
    height,
  }
}

const SHADOW_OFF = 'drop-shadow(0 0 0 rgba(0, 0, 0, 0))'
const SHADOW_LIFT = 'drop-shadow(0 28px 22px rgba(0, 0, 0, 0.6))'
const SHADOW_LAND = 'drop-shadow(0 10px 12px rgba(0, 0, 0, 0.4))'

// Every keyframe uses the same function list so the browser can interpolate it.
// perspective() sits on the flyer itself, so depth is centred on the item.
function tf({ x = 0, y = 0, z = 0, rx = 0, ry = 0, s = 1 }) {
  return (
    `translate3d(${x}px, ${y}px, 0) perspective(${PERSPECTIVE}) translate3d(0, 0, ${z}px) ` +
    `rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`
  )
}

const LIFTED = { z: 80, rx: -8, s: 1.06 }

export const liftAnimation = {
  keyframes: [
    { transform: tf({}), filter: SHADOW_OFF },
    { transform: tf(LIFTED), filter: SHADOW_LIFT },
  ],
  options: { duration: LIFT_MS, easing: 'ease-out', fill: 'forwards' },
}

/** From the lifted pose over `from` to the contained box `to`, spinning along a small arc. */
export function flyAnimation(from, to) {
  const dx = to.left + to.width / 2 - (from.left + from.width / 2)
  const dy = to.top + to.height / 2 - (from.top + from.height / 2)
  const s = to.width / from.width
  return {
    keyframes: [
      { transform: tf(LIFTED), filter: SHADOW_LIFT },
      {
        transform: tf({ x: dx / 2, y: dy / 2 - 70, z: 110, rx: -4, ry: -35, s: (LIFTED.s + s) / 2 }),
        filter: SHADOW_LIFT,
      },
      { transform: tf({ x: dx, y: dy, s }), filter: SHADOW_LAND },
    ],
    options: { duration: FLY_MS, easing: FLY_EASING, fill: 'forwards' },
  }
}

/** Reverse trip: from the panel box `from` back into the shelf rectangle `to`. */
export function returnAnimation(from, to) {
  const dx = to.left + to.width / 2 - (from.left + from.width / 2)
  const dy = to.top + to.height / 2 - (from.top + from.height / 2)
  const s = to.width / from.width
  return {
    keyframes: [
      { transform: tf({}), filter: SHADOW_LAND },
      {
        transform: tf({ x: dx / 2, y: dy / 2 - 50, z: 90, ry: 28, s: (1 + s) / 2 }),
        filter: SHADOW_LIFT,
      },
      { transform: tf({ x: dx, y: dy, s }), filter: SHADOW_OFF },
    ],
    options: { duration: BACK_MS, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', fill: 'forwards' },
  }
}
