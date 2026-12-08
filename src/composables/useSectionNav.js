import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * Index of the section being read: the last one whose top has crossed `line`
 * (px from the viewport top). `tops` are viewport tops, in page order; missing
 * sections are `null`. Before the first section, the first one stays active.
 */
export function pickActive(tops, line) {
  let active = 0
  tops.forEach((top, i) => {
    if (top !== null && top <= line) active = i
  })
  return active
}

/**
 * Whether the nav must dock: its resting spot (`anchorTop` = viewport top of its
 * bottom edge, `navHeight` tall) has scrolled up to the docked position.
 */
export function shouldDock(anchorTop, navHeight, dockTop) {
  return anchorTop - navHeight <= dockTop
}

/**
 * In-page section nav that docks under the fixed header once scrolled past,
 * and tracks which section is being read.
 *
 * @param {{ anchor: import('vue').Ref<HTMLElement|null>,
 *           nav: import('vue').Ref<HTMLElement|null>,
 *           ids: string[], dockTop?: number }} options
 *   `anchor` marks the nav's resting bottom edge (it never moves, unlike the
 *   nav once docked); `ids` are the target section ids, in page order;
 *   `dockTop` is the docked nav's top in px (below the 4rem header).
 */
export function useSectionNav({ anchor, nav, ids, dockTop = 76 }) {
  const docked = ref(false)
  const active = ref(0)
  let frame = 0

  function update() {
    frame = 0
    if (!anchor.value || !nav.value) return
    docked.value = shouldDock(
      anchor.value.getBoundingClientRect().top,
      nav.value.offsetHeight,
      dockTop,
    )
    const tops = ids.map((id) => document.getElementById(id)?.getBoundingClientRect().top ?? null)
    active.value = pickActive(tops, window.innerHeight * 0.4)
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update)
  }

  onMounted(() => {
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
  })
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    if (frame) cancelAnimationFrame(frame)
  })

  return { docked, active }
}
