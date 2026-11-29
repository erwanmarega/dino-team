// "Item comes out of the shelf": state + orchestration of the flights between a
// shelf crop and the product card (and back). Geometry/keyframes live in itemFlight.js.
import { nextTick, ref, watch } from 'vue'
import { cancelAll, play } from './animate'
import {
  cropAspect,
  fitInto,
  flyAnimation,
  liftAnimation,
  prefersReducedMotion,
  returnAnimation,
  toBox,
} from './itemFlight'
import { products } from '../data/products'

export const productByNum = (num) => products.find((p) => p.num === num)

/**
 * @param root        ref to the cabin root element (holes and card slot are looked up in it)
 * @param selectedNum ref to the selected product num (or null)
 * @param hooks       optional stage panning: panEnabled(), panTo(num) -> Promise, panHome()
 */
export function useFlights({ root, selectedNum, hooks = {} }) {
  // holeNums: shelves currently darkened. objectShown: the item has landed in the card.
  const holeNums = ref([])
  const objectShown = ref(false)
  const flyers = ref([]) // { id, num, box } rendered in the fixed flight layer
  const flyerEls = new Map()
  const flights = new Set()
  let flightSeq = 0
  let backing = Promise.resolve() // return flight in progress

  const setFlyerEl = (id, el) => (el ? flyerEls.set(id, el) : flyerEls.delete(id))
  const holeEl = (num) => root.value?.querySelector(`[data-hole="${num}"]`)
  // The leaving card (if any) is still in the DOM while the next one enters
  const slotEl = () => root.value?.querySelector('.panel:not(.panel-leave-active) .panel__photo')

  function newFlight(num) {
    const f = { id: ++flightSeq, num, cancelled: false, anims: new Set() }
    flights.add(f)
    return f
  }

  async function run(f, el, { keyframes, options }) {
    if (f.cancelled || !el) return false
    return (await play(el, keyframes, options, f.anims)) && !f.cancelled
  }

  function removeFlyer(f) {
    flights.delete(f)
    flyerEls.delete(f.id)
    flyers.value = flyers.value.filter((x) => x.id !== f.id)
  }

  function endFlight(f) {
    f.cancelled = true
    removeFlyer(f)
  }

  /** Cancels every flight. Flyers freeze where they are and fade out, unless `instant`. */
  function stopFlights(instant = false) {
    for (const f of [...flights]) {
      f.cancelled = true
      const el = flyerEls.get(f.id)
      if (el && !instant) {
        f.anims.forEach((a) => {
          try {
            a.commitStyles()
          } catch {
            /* element not rendered */
          }
        })
      }
      cancelAll(f.anims)
      if (el && !instant) {
        el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' }).finished
          .catch(() => {})
          .finally(() => removeFlyer(f))
      } else {
        removeFlyer(f)
      }
    }
  }

  /** Fresh start (cabin opening): no flight, no hole, nothing shown. */
  function reset() {
    stopFlights(true)
    objectShown.value = false
    holeNums.value = []
  }

  /** Window resized: rects are stale, so finish any flight on the spot. */
  function settleFlights() {
    if (!flights.size) return
    stopFlights(true)
    holeNums.value = selectedNum.value ? [selectedNum.value] : []
    objectShown.value = !!selectedNum.value
  }

  async function comeOut(num) {
    const product = productByNum(num)
    const f = newFlight(num)
    await nextTick() // card is rendered with its photo slot empty
    if (f.cancelled) return
    if (hooks.panEnabled?.()) {
      // Phone: bring the shelf into view above the sheet before measuring it
      await backing
      if (f.cancelled) return
      await hooks.panTo(num)
      if (f.cancelled) return
    }
    const hole = holeEl(num)
    const slot = slotEl()
    if (!hole || !slot || prefersReducedMotion()) {
      objectShown.value = true
      endFlight(f)
      return
    }
    const from = toBox(hole.getBoundingClientRect())
    flyers.value.push({ id: f.id, num, box: from })
    await nextTick()
    const el = flyerEls.get(f.id)
    if (!(await run(f, el, liftAnimation))) return
    // Measured after the lift so the card has finished sliding in
    const to = fitInto(slot.getBoundingClientRect(), cropAspect(product))
    if (!(await run(f, el, flyAnimation(from, to)))) return
    objectShown.value = true
    endFlight(f)
  }

  async function goBack(num, from) {
    const f = newFlight(num)
    flyers.value.push({ id: f.id, num, box: from })
    await nextTick()
    const hole = holeEl(num)
    const el = flyerEls.get(f.id)
    const ok = hole && (await run(f, el, returnAnimation(from, toBox(hole.getBoundingClientRect()))))
    if (!ok) return
    endFlight(f)
    holeNums.value = holeNums.value.filter((n) => n !== num)
    if (!selectedNum.value) hooks.panHome?.()
  }

  // Runs before the DOM update, so the previous card's slot can still be measured
  watch(selectedNum, (num, prev) => {
    let back = null
    const slot = slotEl()
    if (prev && objectShown.value && slot && !prefersReducedMotion()) {
      back = fitInto(slot.getBoundingClientRect(), cropAspect(productByNum(prev)))
      slot.style.visibility = 'hidden' // the flyer takes over from here
    }
    stopFlights()
    objectShown.value = false
    holeNums.value = [...(back ? [prev] : []), ...(num ? [num] : [])]
    if (back) backing = goBack(prev, back)
    else if (!num) hooks.panHome?.()
    if (num) comeOut(num)
  })

  return { holeNums, objectShown, flyers, setFlyerEl, stopFlights, settleFlights, reset }
}
