// Web Animations helpers shared by the cabin components.

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Plays a Web Animation and registers it in `bucket` so it can be cancelled in bulk.
 * Resolves true when it ran to the end, false if cancelled (or no element).
 */
export async function play(el, keyframes, options, bucket) {
  if (!el) return false
  const anim = el.animate(keyframes, { fill: 'forwards', ...options })
  bucket.add(anim)
  try {
    await anim.finished
    return true
  } catch {
    return false
  }
}

export function cancelAll(bucket) {
  bucket.forEach((a) => a.cancel())
  bucket.clear()
}
