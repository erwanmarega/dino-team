/**
 * v-parallax : slow/fast vertical drift while scrolling.
 *
 *   v-parallax="0.15"      → speed factor (negative = opposite direction)
 *
 * Writes `--parallax-y` (px) on the element; compose it in your own transform:
 *   transform: translateY(var(--parallax-y, 0px))
 * The offset is the distance between the element and the viewport centre times
 * the factor, so it is 0 when centred. One shared scroll listener + rAF, active
 * only while at least one element is near the viewport. Disabled with reduced
 * motion and on small touch screens.
 */
const active = new Map() // el -> { factor, y }
const watched = new Set()
let observer
let ticking = false
let listening = false

function isDisabled() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
  return window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 768
}

function update() {
  ticking = false
  const center = window.innerHeight / 2
  for (const [el, state] of active) {
    const rect = el.getBoundingClientRect()
    // Remove our own translation so the measure does not feed back into itself.
    const base = rect.top + rect.height / 2 - state.y
    const y = Math.round((base - center) * state.factor * 10) / 10
    if (y === state.y) continue
    state.y = y
    el.style.setProperty('--parallax-y', `${y}px`)
  }
}

function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(update)
}

function sync() {
  const shouldListen = active.size > 0
  if (shouldListen && !listening) {
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    listening = true
    onScroll()
  } else if (!shouldListen && listening) {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
    listening = false
  }
}

function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target
          if (entry.isIntersecting) {
            if (!active.has(el) && watched.has(el)) active.set(el, { factor: el._parallax, y: 0 })
          } else {
            active.delete(el)
          }
        }
        sync()
      },
      { rootMargin: '20% 0px 20% 0px' },
    )
  }
  return observer
}

export const parallax = {
  mounted(el, { value }) {
    if (typeof IntersectionObserver === 'undefined' || isDisabled()) return
    const factor = Number(value)
    if (!factor) return
    el._parallax = factor
    el.setAttribute('data-parallax', '')
    watched.add(el)
    getObserver().observe(el)
  },
  updated(el, { value }) {
    if (!watched.has(el)) return
    el._parallax = Number(value) || 0
    const state = active.get(el)
    if (state) state.factor = el._parallax
  },
  unmounted(el) {
    if (!watched.has(el)) return
    observer?.unobserve(el)
    watched.delete(el)
    active.delete(el)
    delete el._parallax
    sync()
  },
}
