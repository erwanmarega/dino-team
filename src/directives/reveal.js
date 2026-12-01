/**
 * v-reveal : fait apparaître un élément quand il entre dans l'écran.
 *
 *   v-reveal                       → monte en fondu
 *   v-reveal="200"                 → idem, avec 200 ms de retard
 *   v-reveal="{ variant: 'left', delay: 100 }"
 *
 * Variantes : up (défaut), left, right, fade, scale, blur, slam (gros titres).
 * Les styles sont dans style.css (.reveal…). Sans IntersectionObserver,
 * rien n'est masqué.
 *
 * Also in this file:
 *   v-reveal-stagger   parent: its direct children reveal one after the other
 *   v-lines            multi-line heading: each line slides up from a mask
 */
let observer

function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0, rootMargin: '0px 0px -10% 0px' },
    )
  }
  return observer
}

export const reveal = {
  mounted(el, { value }) {
    if (typeof IntersectionObserver === 'undefined') return
    const opts = typeof value === 'number' ? { delay: value } : value || {}
    el.classList.add('reveal', `reveal--${opts.variant || 'up'}`)
    if (opts.delay) el.style.setProperty('--reveal-delay', `${opts.delay}ms`)
    getObserver().observe(el)
  },
  unmounted(el) {
    observer?.unobserve(el)
  },
}

/**
 * v-reveal-stagger : staggers the reveal of the direct children of an element.
 *
 *   v-reveal-stagger                      → 90 ms step, "up" variant
 *   v-reveal-stagger="120"                → 120 ms step
 *   v-reveal-stagger="{ step: 80, variant: 'scale', start: 100 }"
 *
 * Children reuse the .reveal CSS (never redefine `transition` on them).
 */
const staggerState = new WeakMap()
let staggerObserver

function getStaggerObserver() {
  if (!staggerObserver) {
    staggerObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const state = staggerState.get(entry.target)
          staggerObserver.unobserve(entry.target)
          if (!state) continue
          state.visible = true
          for (const child of entry.target.children) child.classList.add('is-visible')
        }
      },
      { threshold: 0, rootMargin: '0px 0px -10% 0px' },
    )
  }
  return staggerObserver
}

function applyStagger(el, value) {
  const state = staggerState.get(el)
  const opts = typeof value === 'number' ? { step: value } : value || {}
  const step = opts.step ?? 90
  const start = opts.start ?? 0
  const variant = opts.variant || 'up'
  Array.from(el.children).forEach((child, i) => {
    if (child.classList.contains('reveal')) return
    child.classList.add('reveal', `reveal--${variant}`)
    child.style.setProperty('--reveal-delay', `${start + i * step}ms`)
    if (state.visible) child.classList.add('is-visible')
  })
}

export const revealStagger = {
  mounted(el, { value }) {
    if (typeof IntersectionObserver === 'undefined') return
    staggerState.set(el, { visible: false })
    applyStagger(el, value)
    getStaggerObserver().observe(el)
  },
  updated(el, { value }) {
    // Picks up children added later (v-for), without touching existing ones.
    if (staggerState.has(el)) applyStagger(el, value)
  },
  unmounted(el) {
    staggerObserver?.unobserve(el)
    staggerState.delete(el)
  },
}

/**
 * v-lines : mask reveal for headings made of several block <span> lines.
 *
 *   <h1 v-lines><span>First line</span><span>Second line</span></h1>
 *
 * Each direct child element is wrapped in a mask; its content slides up with a
 * 120 ms stagger. The text content of the heading is unchanged.
 */
let linesObserver

function getLinesObserver() {
  if (!linesObserver) {
    linesObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-visible')
          linesObserver.unobserve(entry.target)
        }
      },
      { threshold: 0, rootMargin: '0px 0px -10% 0px' },
    )
  }
  return linesObserver
}

export const lines = {
  mounted(el) {
    if (typeof IntersectionObserver === 'undefined') return
    el.classList.add('lines')
    Array.from(el.children).forEach((line, i) => {
      const inner = document.createElement('span')
      inner.className = 'lines__inner'
      inner.style.setProperty('--line-delay', `${i * 120}ms`)
      while (line.firstChild) inner.appendChild(line.firstChild)
      line.appendChild(inner)
      line.classList.add('lines__line')
    })
    getLinesObserver().observe(el)
  },
  unmounted(el) {
    linesObserver?.unobserve(el)
  },
}
