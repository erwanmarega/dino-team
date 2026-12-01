import { ref } from 'vue'

/**
 * Horizontal swipe strip (scroll-snap row of cards) with dot navigation.
 * The CSS decides when the row actually scrolls; on wider layouts it is a plain grid
 * and the dots are hidden, so these helpers simply have nothing to do.
 *
 *   const { track, active, onScroll, goTo } = useSwipeTrack(() => items.length)
 *   <div ref="track" @scroll.passive="onScroll"> cards </div>
 *
 * @param count getter returning the number of cards (clamps the active index)
 */
export function useSwipeTrack(count) {
  const track = ref(null)
  const active = ref(0)

  /** Index of the card snapped at the start of the strip. */
  function onScroll() {
    const el = track.value
    if (!el || !el.children.length) return
    const step = el.children[0].getBoundingClientRect().width
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0
    if (!step) return
    active.value = Math.max(0, Math.min(count() - 1, Math.round(el.scrollLeft / (step + gap))))
  }

  /** Scrolls card `i` to the start of the strip (respects scroll-padding). */
  function goTo(i) {
    const card = track.value?.children[i]
    if (!card) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest', inline: 'start' })
  }

  return { track, active, onScroll, goTo }
}
