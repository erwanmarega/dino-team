/**
 * v-count-up : counts a number from 0 to its target when it enters the screen.
 *
 *   v-count-up="{ to: 5, decimals: 0, duration: 1400, suffix: '/5' }"
 *
 * The final text always equals formatCount(to, ...). With reduced motion or
 * without IntersectionObserver, the final text is set immediately.
 */
export function easeOutCubic(t) {
  return 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3)
}

export function formatCount(value, { decimals = 0, suffix = '' } = {}) {
  return `${value.toFixed(decimals)}${suffix}`
}

const running = new WeakMap() // el -> rAF id
let observer
const targets = new WeakMap() // el -> options

function run(el, opts) {
  const { to, decimals = 0, suffix = '', duration = 1400 } = opts
  const start = performance.now()
  const step = (now) => {
    const t = duration > 0 ? (now - start) / duration : 1
    if (t >= 1) {
      el.textContent = formatCount(to, { decimals, suffix })
      running.delete(el)
      return
    }
    el.textContent = formatCount(to * easeOutCubic(t), { decimals, suffix })
    running.set(el, requestAnimationFrame(step))
  }
  running.set(el, requestAnimationFrame(step))
}

function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          observer.unobserve(entry.target)
          const opts = targets.get(entry.target)
          if (opts) run(entry.target, opts)
        }
      },
      { threshold: 0, rootMargin: '0px 0px -10% 0px' },
    )
  }
  return observer
}

export const countUp = {
  mounted(el, { value }) {
    const opts = value || {}
    if (typeof opts.to !== 'number') return
    const final = formatCount(opts.to, opts)
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || typeof IntersectionObserver === 'undefined') {
      el.textContent = final
      return
    }
    el.setAttribute('data-count-up', '')
    el.textContent = formatCount(0, opts)
    targets.set(el, opts)
    getObserver().observe(el)
  },
  unmounted(el) {
    observer?.unobserve(el)
    targets.delete(el)
    const id = running.get(el)
    if (id) cancelAnimationFrame(id)
    running.delete(el)
  },
}
