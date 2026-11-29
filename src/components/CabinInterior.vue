<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import ItemCrop from './ItemCrop.vue'
import ProductObject from './ProductObject.vue'
import { boutique, boutiqueInterior, INTERIOR_RATIO, preloadScene, SCENE_SIZES } from '../assets/scenes'
import {
  cropAspect,
  fitInto,
  flyAnimation,
  liftAnimation,
  prefersReducedMotion,
  returnAnimation,
  toBox,
} from '../composables/itemFlight'
import { site } from '../config/site'
import { products } from '../data/products'

const props = defineProps({
  open: { type: Boolean, default: false },
})
const emit = defineEmits(['close'])

// Tuning: entry / exit timings (ms) and the doorway the exterior zooms into
const ZOOM_MS = 900
const ENTRY_FADE_MS = 300
const ZOOM_SCALE = 3.2
const DOOR_ORIGIN = '52% 54%'
const REVEAL_MS = 800
const LEAVE_MS = 450
const FADE_MS = 200
const DECODE_TIMEOUT_MS = 2500

const selectedNum = ref(null)
const selected = computed(() => products.find((p) => p.num === selectedNum.value) ?? null)
const shopLink = computed(() => selected.value?.url || site.shopUrl)

const closeBtn = ref(null)
const root = ref(null)
const stage = ref(null)
const interiorImg = ref(null)
const entry = ref(null)
const entryImg = ref(null)
const entryDark = ref(null)
const entryVeil = ref(null)
let opener = null

// closed -> entering (exterior zoom) -> in -> leaving -> closed
const mounted = ref(false)
const phase = ref('closed')
const entryVisible = ref(false)

const productByNum = (num) => products.find((p) => p.num === num)

// ---- Animation plumbing -------------------------------------------------

const lifeAnims = new Set()
let lifeId = 0

/** Plays a Web Animation; resolves true when it ran to the end, false if cancelled. */
async function play(el, keyframes, options, bucket = lifeAnims) {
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

function cancelLifeAnims() {
  lifeAnims.forEach((a) => a.cancel())
  lifeAnims.clear()
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Resolves once the interior photo is decoded, or after a max wait: never hangs. */
async function interiorReady() {
  const img = interiorImg.value
  if (!img || typeof img.decode !== 'function') return
  await Promise.race([img.decode().catch(() => {}), wait(DECODE_TIMEOUT_MS)])
}

// ---- Open / close -------------------------------------------------------

function release() {
  document.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', settleFlights)
}

async function enter() {
  const id = ++lifeId
  cancelLifeAnims()
  stopFlights(true)
  opener = document.activeElement
  selectedNum.value = null
  objectShown.value = false
  holeNums.value = []
  mounted.value = true
  entryVisible.value = !prefersReducedMotion()
  phase.value = 'entering'
  document.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', settleFlights)
  document.body.style.overflow = 'hidden'
  preloadScene(boutiqueInterior)
  await nextTick()
  root.value?.focus()

  if (prefersReducedMotion()) {
    phase.value = 'in'
    await nextTick()
    closeBtn.value?.focus()
    play(root.value, [{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS })
    return
  }

  // Phase A: zoom into the doorway while the interior photo loads
  // Starts looking like the hero (same veil, drift-like scale), then the veil lifts
  // as the camera pushes through the doorway.
  const darkness = [{ opacity: 0 }, { opacity: 0.2, offset: 0.6 }, { opacity: 1 }]
  const zoomOpts = { duration: ZOOM_MS, delay: ENTRY_FADE_MS, easing: 'cubic-bezier(0.7, 0, 0.3, 1)', fill: 'both' }
  play(entry.value, [{ opacity: 0 }, { opacity: 1 }], { duration: ENTRY_FADE_MS, easing: 'ease-out' })
  play(
    entryImg.value,
    [
      { transform: 'scale(1.05)', filter: 'blur(0px)' },
      { transform: `scale(${ZOOM_SCALE})`, filter: 'blur(6px)' },
    ],
    zoomOpts,
  )
  play(entryVeil.value, [{ opacity: 1 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], zoomOpts)
  const zoomed = play(entryDark.value, darkness, zoomOpts)
  await Promise.all([zoomed, interiorReady()])
  if (id !== lifeId) return

  // Phase B: step into the interior while the exterior fades away
  phase.value = 'in'
  await nextTick()
  if (id !== lifeId) return
  closeBtn.value?.focus()
  play(
    stage.value,
    [
      { scale: 1.15, filter: 'blur(8px)', opacity: 0 },
      { scale: 1, filter: 'blur(0px)', opacity: 1 },
    ],
    { duration: REVEAL_MS, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
  )
  await play(entry.value, [{ opacity: 1 }, { opacity: 0 }], { duration: REVEAL_MS * 0.75 })
  if (id === lifeId) entryVisible.value = false
}

async function leave() {
  if (!mounted.value) return
  const id = ++lifeId
  release()
  cancelLifeAnims()
  stopFlights(true)
  phase.value = 'leaving'
  entryVisible.value = false
  const reduced = prefersReducedMotion()
  await play(
    root.value,
    reduced
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [
          { opacity: 1, transform: 'scale(1)' },
          { opacity: 0, transform: 'scale(0.94)' },
        ],
    { duration: reduced ? FADE_MS : LEAVE_MS, easing: 'ease-in-out' },
  )
  if (id !== lifeId) return
  mounted.value = false
  phase.value = 'closed'
  document.body.style.overflow = ''
  if (opener instanceof HTMLElement) opener.focus()
  opener = null
}

function toggle(num) {
  if (phase.value !== 'in') return
  selectedNum.value = selectedNum.value === num ? null : num
}

function onKeydown(e) {
  if (phase.value !== 'in') {
    // Entry animation running: swallow keys so focus cannot leave the dialog
    if (e.key === 'Escape' || e.key === 'Tab') e.preventDefault()
    return
  }
  if (e.key === 'Escape') {
    // Close the product card first, then the cabin
    if (selectedNum.value) selectedNum.value = null
    else emit('close')
    return
  }
  if (e.key !== 'Tab' || !root.value) return
  const items = [...root.value.querySelectorAll('button, a[href]')].filter(
    (el) => el.offsetParent !== null,
  )
  if (!items.length) return
  const first = items[0]
  const last = items[items.length - 1]
  if (!items.includes(document.activeElement)) {
    e.preventDefault()
    first.focus()
  } else if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}

watch(
  () => props.open,
  (isOpen) => (isOpen ? enter() : leave()),
)

// ---- Item comes out of the shelf ----------------------------------------

// holeNums: shelves currently darkened. objectShown: the 3D object is visible in the panel.
const holeNums = ref([])
const objectShown = ref(false)
const flyers = ref([]) // { id, num, box } rendered in the fixed flight layer
const flyerEls = new Map()
const flights = new Set()
let flightSeq = 0

const holeEl = (num) => root.value?.querySelector(`[data-hole="${num}"]`)
// The leaving panel (if any) is still in the DOM while the next one enters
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
    f.anims.forEach((a) => a.cancel())
    if (el && !instant) {
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' }).finished
        .catch(() => {})
        .finally(() => removeFlyer(f))
    } else {
      removeFlyer(f)
    }
  }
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
  await nextTick() // panel is rendered with its photo slot empty
  const hole = holeEl(num)
  const slot = slotEl()
  if (f.cancelled) return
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
  // Measured after the lift so the panel has finished sliding in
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
}

// Runs before the DOM update, so the previous panel's slot can still be measured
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
  if (back) goBack(prev, back)
  if (num) comeOut(num)
})

onBeforeUnmount(() => {
  release()
  lifeId++
  cancelLifeAnims()
  stopFlights(true)
  document.body.style.overflow = ''
})
</script>

<template>
  <div
    v-if="mounted"
    ref="root"
    class="cabin"
    :class="{
      'is-in': phase === 'in' || phase === 'leaving',
      'is-busy': phase !== 'in',
    }"
    role="dialog"
    aria-modal="true"
    aria-labelledby="cabin-title"
    tabindex="-1"
    :style="{ '--ratio': INTERIOR_RATIO }"
  >
    <div ref="stage" class="cabin__stage">
      <img
        ref="interiorImg"
        :src="boutiqueInterior.src"
        :srcset="boutiqueInterior.srcset"
        :sizes="SCENE_SIZES"
        alt="Intérieur de la cabane DinoTeam"
        class="cabin__img"
      />
      <span
        v-for="p in products"
        :key="`hole-${p.num}`"
        class="hole"
        :class="{ 'is-on': holeNums.includes(p.num) }"
        :data-hole="p.num"
        :style="{ left: `${p.crop.x}%`, top: `${p.crop.y}%`, width: `${p.crop.w}%`, height: `${p.crop.h}%` }"
        aria-hidden="true"
      ></span>
      <button
        v-for="(p, i) in products"
        :key="p.num"
        type="button"
        class="spot rise rise--pop"
        :class="{ 'is-active': selectedNum === p.num }"
        :style="{ left: `${p.spot.x}%`, top: `${p.spot.y}%`, '--d': `${450 + i * 60}ms` }"
        :aria-label="`Voir ${p.category}`"
        :aria-pressed="selectedNum === p.num"
        @click="toggle(p.num)"
      >
        <span class="spot__dot" aria-hidden="true">+</span>
        <span class="spot__pill label-mono" aria-hidden="true">
          {{ p.category }}
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </span>
      </button>
    </div>

    <div class="cabin__shade" aria-hidden="true"></div>

    <header class="cabin__head rise" style="--d: 350ms">
      <p class="label-mono text-primary">01 — Boutique / Intérieur</p>
      <h2 id="cabin-title" class="cabin__title">Dans la cabane</h2>
      <p class="cabin__lede">Choisis un article pour découvrir sa fiche.</p>
    </header>

    <button
      ref="closeBtn"
      type="button"
      class="cabin__close rise"
      style="--d: 500ms"
      aria-label="Fermer la cabane"
      @click="emit('close')"
    >
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <path d="M5 5l14 14M19 5L5 19" />
      </svg>
    </button>

    <Transition name="panel">
      <aside v-if="selected" :key="selected.num" class="panel" aria-label="Fiche produit">
        <button type="button" class="panel__close" aria-label="Fermer la fiche" @click="selectedNum = null">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>

        <div class="panel__media">
          <div class="panel__photo">
            <ProductObject :product="selected" :shown="objectShown" />
          </div>
          <p v-if="!selected.photo" class="panel__soon label-mono text-muted">Photo officielle à venir</p>
        </div>

        <div class="panel__body">
          <p class="label-mono text-primary">{{ selected.category }}</p>
          <h3 v-if="selected.name" class="panel__name">{{ selected.name }}</h3>
          <h3 v-else class="panel__name"><span class="tag label-mono">Nom du produit à compléter</span></h3>

          <p v-if="selected.price" class="panel__price">{{ selected.price }} €</p>
          <p v-else class="panel__price"><span class="tag label-mono">Prix à compléter</span></p>

          <p v-if="selected.description" class="panel__desc">{{ selected.description }}</p>
          <div v-else class="panel__desc">
            <p class="label-mono text-muted">Description du produit — à compléter</p>
            <span class="skeleton-line"></span>
            <span class="skeleton-line skeleton-line--short"></span>
          </div>

          <a
            v-if="shopLink"
            :href="shopLink"
            target="_blank"
            rel="noopener"
            class="btn btn--leaf btn--xl panel__cta"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 7h12l-1 13H7L6 7Z" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
            Voir dans la boutique
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
            <span class="sr-only">(nouvel onglet)</span>
          </a>
          <span v-else class="btn btn--trail btn--xl panel__cta is-off" aria-disabled="true"
            >Boutique bientôt en ligne</span
          >
        </div>
      </aside>
    </Transition>

    <div class="cabin__bar rise" style="--d: 700ms">
      <button type="button" class="btn btn--trail cabin__exit" @click="emit('close')">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M5 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17" />
          <path d="M3 21h18" />
          <path d="M12.5 12h.01" />
        </svg>
        Sortir de la cabane
      </button>
      <ul class="chips" aria-label="Catégories">
        <li v-for="p in products" :key="p.num">
          <button
            type="button"
            class="chip label-mono"
            :class="{ 'is-active': selectedNum === p.num }"
            :aria-pressed="selectedNum === p.num"
            @click="toggle(p.num)"
          >
            {{ p.category }}
          </button>
        </li>
      </ul>
    </div>

    <!-- Items in flight between the shelf and the product card -->
    <div class="flight" aria-hidden="true">
      <div
        v-for="f in flyers"
        :key="f.id"
        :ref="(el) => (el ? flyerEls.set(f.id, el) : flyerEls.delete(f.id))"
        class="flyer"
        :style="{
          left: `${f.box.left}px`,
          top: `${f.box.top}px`,
          width: `${f.box.width}px`,
          height: `${f.box.height}px`,
        }"
      >
        <ItemCrop :product="productByNum(f.num)" />
      </div>
    </div>

    <!-- Exterior zoom (phase A) -->
    <div v-if="entryVisible" ref="entry" class="entry" aria-hidden="true">
      <img
        ref="entryImg"
        :src="boutique.src"
        :srcset="boutique.srcset"
        :sizes="SCENE_SIZES"
        alt=""
        class="entry__img"
        :style="{ transformOrigin: DOOR_ORIGIN }"
      />
      <div ref="entryVeil" class="entry__veil">
        <div class="entry__layer bg-canopy"></div>
        <div class="entry__layer bg-side-fade"></div>
      </div>
      <div ref="entryDark" class="entry__dark"></div>
    </div>
  </div>
</template>

<style scoped>
.cabin {
  position: fixed;
  inset: 0;
  z-index: 80; /* above SiteHeader (50), ForestCurtain (60) and MenuOverlay (70) */
  overflow: hidden;
  color: var(--foreground);
  outline: none;
}
.cabin.is-in {
  background: var(--background);
}
/* Entry zoom running or cabin closing: nothing is clickable */
.cabin.is-busy {
  pointer-events: none;
}
.cabin:not(.is-in) .cabin__stage {
  opacity: 0;
}
.cabin__stage {
  position: absolute;
  top: 50%;
  left: 50%;
  /* Cover the viewport while keeping the image ratio, so % hotspots stay pinned */
  width: max(100vw, calc(100svh * var(--ratio)));
  height: max(100svh, calc(100vw / var(--ratio)));
  transform: translate(-50%, -50%);
}
.cabin__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: fill;
}
.cabin__shade {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(to bottom right, oklch(0.1 0.01 155 / 0.8), transparent 55%),
    linear-gradient(to top, oklch(0.1 0.01 155 / 0.7), transparent 30%);
}

.cabin__head {
  position: absolute;
  top: 1.25rem;
  left: 1.25rem;
  right: 4.5rem;
  max-width: 28rem;
  pointer-events: none;
}
.cabin__title {
  margin-top: 0.5rem;
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 9vw, 4.5rem);
  font-weight: 900;
  line-height: 1;
  text-transform: uppercase;
}
.cabin__lede {
  margin-top: 0.75rem;
  font-size: 1rem;
  color: color-mix(in oklab, var(--foreground) 90%, transparent);
}

.cabin__close,
.panel__close {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: 50%;
  background: oklch(0.13 0.008 155 / 0.6);
  color: inherit;
  cursor: pointer;
  transition:
    border-color 0.2s,
    color 0.2s;
}
.cabin__close:hover,
.panel__close:hover {
  border-color: var(--primary);
  color: var(--primary);
}
.cabin__close {
  position: absolute;
  top: 1.25rem;
  right: 1.25rem;
  width: 2.5rem;
  height: 2.5rem;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

/* Staged reveal once the interior is shown (delay set inline with --d) */
.cabin:not(.is-in) .rise {
  opacity: 0;
}
.cabin.is-in .rise {
  animation: cabin-rise 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) var(--d, 0ms) both;
}
.cabin.is-in .rise--pop {
  animation-name: cabin-pop;
}
@keyframes cabin-rise {
  from {
    opacity: 0;
    translate: 0 14px;
  }
}
@keyframes cabin-pop {
  from {
    opacity: 0;
    scale: 0.6;
  }
}

/* Exterior zoom layer (phase A) */
.entry {
  position: absolute;
  inset: 0;
  z-index: 20;
  overflow: hidden;
  background: oklch(0.1 0.01 155);
  pointer-events: none;
}
.entry__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  will-change: transform, filter;
}
.entry__veil,
.entry__layer {
  position: absolute;
  inset: 0;
}
.entry__dark {
  position: absolute;
  inset: 0;
  opacity: 0;
  background: radial-gradient(ellipse at 52% 54%, oklch(0.08 0.01 155 / 0.7), oklch(0.05 0.005 155));
}

/* Shelf spot left empty while the item is out */
/* Dark items on a dark shelf: dimming alone is invisible, so the gap is blurred,
   crushed to near-black and outlined like a ghost of the item that left. */
.hole {
  position: absolute;
  border-radius: 8px;
  background: oklch(0.06 0.01 155 / 0.45);
  backdrop-filter: blur(6px) brightness(0.35) saturate(0.6);
  -webkit-backdrop-filter: blur(6px) brightness(0.35) saturate(0.6);
  box-shadow:
    inset 0 0 1.5rem 0.5rem oklch(0.03 0.005 155 / 0.9),
    0 0 0 1px color-mix(in oklab, var(--primary) 45%, transparent),
    0 0 1.5rem -0.25rem color-mix(in oklab, var(--primary) 35%, transparent);
  outline: 1px dashed color-mix(in oklab, var(--primary) 55%, transparent);
  outline-offset: -6px;
  opacity: 0;
  transition: opacity 0.35s ease;
  pointer-events: none;
}
.hole.is-on {
  opacity: 1;
}

/* Items in flight (each flyer carries its own perspective, see itemFlight.js) */
.flight {
  position: absolute;
  inset: 0;
  z-index: 10;
  pointer-events: none;
}
.flyer {
  position: fixed;
  will-change: transform, filter;
}

/* Hotspots */
.spot {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 0;
  border: 0;
  background: none;
  color: var(--foreground);
  cursor: pointer;
  /* Circle centre sits exactly on the spot */
  transform: translate(-50%, -1.75rem);
}
.spot__dot {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3.5rem;
  height: 3.5rem;
  border: 2px solid var(--primary);
  border-radius: 50%;
  background: oklch(0.13 0.008 155 / 0.7);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  font-family: var(--font-display);
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1;
  color: var(--primary);
  transition:
    background-color 0.2s,
    color 0.2s,
    scale 0.2s;
}
.spot__dot::after {
  content: '';
  position: absolute;
  inset: -2px;
  border: 2px solid var(--primary);
  border-radius: 50%;
  opacity: 0;
  animation: pulse 2.4s ease-out infinite;
}
.spot__pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.7rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: oklch(0.13 0.008 155 / 0.7);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  font-weight: 700;
  white-space: nowrap;
  transition:
    background-color 0.2s,
    color 0.2s,
    border-color 0.2s;
}
.spot:hover .spot__dot,
.spot:focus-visible .spot__dot,
.spot.is-active .spot__dot {
  background: var(--primary);
  color: var(--primary-foreground);
  scale: 1.08;
}
.spot:hover .spot__pill,
.spot:focus-visible .spot__pill,
.spot.is-active .spot__pill {
  border-color: var(--primary);
  background: var(--primary);
  color: var(--primary-foreground);
}
@keyframes pulse {
  0% {
    opacity: 0.7;
    transform: scale(1);
  }
  100% {
    opacity: 0;
    transform: scale(1.6);
  }
}

/* Bottom bar: exit button + category chips */
.cabin__bar {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column-reverse;
  gap: 0.75rem;
  padding: 0 1rem 1rem;
  pointer-events: none;
}
.cabin__bar > * {
  pointer-events: auto;
}
.cabin__exit {
  align-self: flex-start;
}
.chips {
  display: flex;
  gap: 0.5rem;
  margin: 0;
  padding: 0.25rem 0;
  list-style: none;
  overflow-x: auto;
  scrollbar-width: none;
}
.chips::-webkit-scrollbar {
  display: none;
}
.chips li {
  flex: none;
}
.chip {
  padding: 0.6rem 1rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: oklch(0.13 0.008 155 / 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: var(--foreground);
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color 0.2s,
    color 0.2s,
    border-color 0.2s;
}
.chip:hover {
  border-color: var(--primary);
  color: var(--primary);
}
.chip.is-active {
  border-color: var(--primary);
  background: var(--primary);
  color: var(--primary-foreground);
}

/* Product card: bottom sheet on mobile */
.panel {
  position: absolute;
  right: 1rem;
  bottom: 8.25rem;
  left: 1rem;
  display: flex;
  gap: 1rem;
  max-height: 50svh;
  overflow-y: auto;
  padding: 1rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: oklch(0.13 0.008 155 / 0.88);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: var(--shadow-card);
}
.panel__close {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  z-index: 1;
  width: 2rem;
  height: 2rem;
}
.panel__media {
  display: flex;
  flex: none;
  flex-direction: column;
  align-self: flex-start;
  gap: 0.35rem;
  width: 6.5rem;
}
/* Slot the item lands in: ProductObject fills it (no overflow clipping, it is 3D) */
.panel__photo {
  width: 100%;
  aspect-ratio: 3 / 4;
}
.panel__soon {
  font-size: 0.55rem;
  text-align: center;
}
.panel__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
  padding-right: 1.5rem;
}
.panel__name {
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1.1;
  text-transform: uppercase;
}
.panel__price {
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 700;
}
.panel__desc {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: var(--muted-foreground);
}
.panel__cta {
  align-self: flex-start;
  gap: 0.6rem;
  margin-top: 0.5rem;
}
.tag {
  display: inline-block;
  max-width: 100%;
  padding: 0.3rem 0.6rem;
  border: 1px dashed color-mix(in oklab, var(--primary) 50%, transparent);
  border-radius: 2px;
  background: repeating-linear-gradient(
    135deg,
    color-mix(in oklab, var(--primary) 5%, transparent) 0 10px,
    transparent 10px 20px
  );
  color: var(--primary);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}
.skeleton-line {
  display: block;
  width: 100%;
  height: 0.6rem;
  border-radius: 999px;
  background: color-mix(in oklab, var(--foreground) 14%, transparent);
}
.skeleton-line--short {
  width: 60%;
}
.is-off {
  cursor: not-allowed;
  opacity: 0.6;
  pointer-events: none;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

/* Transitions (kept shorter than the lift so the slot rect is final when the item flies) */
.panel-enter-active,
.panel-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.22s ease;
}
.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: translateY(1.5rem);
}

@media (min-width: 768px) {
  .cabin__head {
    top: 2rem;
    left: 2.5rem;
  }
  .cabin__close {
    top: 2rem;
    right: 2.5rem;
  }
  .cabin__bar {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: end;
    padding: 0 2.5rem 2rem;
  }
  .cabin__exit {
    grid-column: 1;
  }
  .chips {
    grid-column: 2;
    max-width: 100%;
  }
  .panel {
    top: 50%;
    right: 2.5rem;
    bottom: auto;
    left: auto;
    flex-direction: column;
    width: 24rem;
    max-height: calc(100svh - 12rem);
    padding: 1.25rem;
    transform: translateY(-50%);
  }
  .panel__media {
    align-self: stretch;
    width: auto;
  }
  .panel__photo {
    aspect-ratio: 4 / 3;
  }
  .panel__soon {
    font-size: 0.65rem;
  }
  .panel__body {
    padding-right: 0;
  }
  .panel-enter-from,
  .panel-leave-to {
    transform: translate(2rem, -50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .spot__dot::after {
    animation: none;
  }
  .cabin.is-in .rise {
    animation: none;
  }
  .hole {
    transition: none;
  }
  .panel-enter-active,
  .panel-leave-active,
  .spot__dot {
    transition: none;
  }
}
</style>
