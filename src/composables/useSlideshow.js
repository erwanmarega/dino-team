import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * Plain (component-free) autoplay timer, so it can be tested on its own.
 * Ticks every `interval` ms while running; `stop()` is permanent.
 */
export function createAutoplay(onTick, interval) {
  let timer = null
  let stopped = false

  function clear() {
    if (timer !== null) clearInterval(timer)
    timer = null
  }
  function start() {
    if (stopped) return
    clear()
    timer = setInterval(onTick, interval)
  }
  function stop() {
    stopped = true
    clear()
  }

  return { start, pause: clear, stop }
}

/**
 * Auto-rotating slideshow index with hover/focus pause.
 *
 *   const { active, goTo, pause, resume } = useSlideshow(slides.length)
 *
 * No autoplay with reduced motion or fewer than two slides. Autoplay also
 * pauses while the tab is hidden. `goTo` is a user choice: it ends autoplay.
 *
 * @param count    number of slides
 * @param interval delay between slides, in ms
 */
export function useSlideshow(count, { interval = 6000 } = {}) {
  const active = ref(0)
  const canPlay =
    count > 1 &&
    !(
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )

  const autoplay = createAutoplay(() => {
    active.value = (active.value + 1) % count
  }, interval)

  let userPaused = false

  function onVisibility() {
    if (document.hidden) autoplay.pause()
    else if (!userPaused) autoplay.start()
  }

  /** Hover/focus pause. */
  function pause() {
    userPaused = true
    autoplay.pause()
  }

  /** Hover/focus resume (no-op once the user took control, or when hidden). */
  function resume() {
    userPaused = false
    if (canPlay && !document.hidden) autoplay.start()
  }

  /** User selection: shows slide `i` and stops autoplay for good. */
  function goTo(i) {
    if (i < 0 || i >= count) return
    active.value = i
    autoplay.stop()
  }

  onMounted(() => {
    if (!canPlay) return
    document.addEventListener('visibilitychange', onVisibility)
    if (!document.hidden) autoplay.start()
  })

  onBeforeUnmount(() => {
    autoplay.stop()
    document.removeEventListener('visibilitychange', onVisibility)
  })

  return { active, goTo, pause, resume }
}
