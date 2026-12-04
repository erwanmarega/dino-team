<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import CabinBar from './CabinBar.vue'
import CabinEntry from './CabinEntry.vue'
import CabinStage from './CabinStage.vue'
import ItemCrop from './ItemCrop.vue'
import ProductCard from './ProductCard.vue'
import { boutiqueInterior, preloadScene } from '../../assets/scenes'
import { cancelAll, play, wait } from '../../composables/animate'
import { prefersReducedMotion } from '../../composables/itemFlight'
import { warmModelViewer } from '../../composables/modelViewer'
import { productByNum, useFlights } from '../../composables/useFlights'

// Fullscreen dialog: shell, phases, focus trap and keyboard. The photo/hotspots live in
// CabinStage, the exterior zoom in CabinEntry, the product card in ProductCard.
const props = defineProps({
  open: { type: Boolean, default: false },
})
const emit = defineEmits(['close'])

// Tuning: entry / exit timings (ms)
const REVEAL_MS = 800
const LEAVE_MS = 450
const FADE_MS = 200
const DECODE_TIMEOUT_MS = 2500

const selectedNum = ref(null)
const selected = computed(() => productByNum(selectedNum.value) ?? null)
// The card sits on the side opposite to the item so it never covers its hotspot
const cardSide = computed(() => (selected.value && selected.value.spot.x > 50 ? 'left' : 'right'))

const closeBtn = ref(null)
const root = ref(null)
const stageRef = ref(null)
const entryRef = ref(null)
let opener = null

// closed -> entering (exterior zoom) -> in -> leaving -> closed
const mounted = ref(false)
const phase = ref('closed')
const entryVisible = ref(false)
// Phones: "swipe to explore" hint, shown once inside until the first gesture
const hint = ref(false)

/** Phones only: show the swipe hint and sweep the photo once (tour skips reduced motion). */
function startExplore() {
  if (!stageRef.value?.panEnabled()) return
  hint.value = true
  stageRef.value.tour()
}

const lifeAnims = new Set()
let lifeId = 0

const { holeNums, objectShown, flyers, setFlyerEl, stopFlights, settleFlights, reset } = useFlights({
  root,
  selectedNum,
  hooks: {
    panEnabled: () => stageRef.value?.panEnabled() ?? false,
    panTo: (num) => stageRef.value?.panTo(num),
    panHome: () => stageRef.value?.panHome(),
  },
})

/** Resolves once the interior photo is decoded, or after a max wait: never hangs. */
const interiorReady = () => Promise.race([stageRef.value?.decode(), wait(DECODE_TIMEOUT_MS)])

function release() {
  document.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', settleFlights)
}

function cancelLife() {
  cancelAll(lifeAnims)
  entryRef.value?.cancel()
}

async function enter() {
  const id = ++lifeId
  cancelLife()
  opener = document.activeElement
  selectedNum.value = null
  hint.value = false
  reset()
  mounted.value = true
  entryVisible.value = !prefersReducedMotion()
  phase.value = 'entering'
  document.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', settleFlights)
  document.body.style.overflow = 'hidden'
  preloadScene(boutiqueInterior)
  warmModelViewer()
  await nextTick()
  root.value?.focus()

  if (prefersReducedMotion()) {
    phase.value = 'in'
    await nextTick()
    closeBtn.value?.focus()
    play(root.value, [{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS }, lifeAnims)
    startExplore()
    return
  }

  // Phase A: zoom into the doorway while the interior photo loads
  await Promise.all([entryRef.value?.zoom(), interiorReady()])
  if (id !== lifeId) return

  // Phase B: step into the interior while the exterior fades away
  phase.value = 'in'
  await nextTick()
  if (id !== lifeId) return
  closeBtn.value?.focus()
  play(
    stageRef.value?.pan,
    [
      { scale: 1.15, filter: 'blur(8px)', opacity: 0 },
      { scale: 1, filter: 'blur(0px)', opacity: 1 },
    ],
    { duration: REVEAL_MS, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
    lifeAnims,
  )
  await entryRef.value?.fadeOut(REVEAL_MS * 0.75)
  if (id !== lifeId) return
  entryVisible.value = false
  startExplore()
}

async function leave() {
  if (!mounted.value) return
  const id = ++lifeId
  release()
  cancelLife()
  stopFlights(true)
  phase.value = 'leaving'
  entryVisible.value = false
  hint.value = false
  stageRef.value?.stopTour()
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
    lifeAnims,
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
  hint.value = false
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
  const items = [...root.value.querySelectorAll('button, a[href], model-viewer')].filter(
    (el) => el.offsetParent !== null && !el.closest('[inert]'),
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

onBeforeUnmount(() => {
  release()
  lifeId++
  cancelLife()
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
      'has-card': !!selected,
      'card-left': !!selected && cardSide === 'left',
    }"
    role="dialog"
    aria-modal="true"
    aria-labelledby="cabin-title"
    tabindex="-1"
  >
    <CabinStage
      ref="stageRef"
      class="cabin__stage"
      :hole-nums="holeNums"
      :selected-num="selectedNum"
      @select="toggle"
      @interact="hint = false"
    />

    <div class="cabin__shade" aria-hidden="true"></div>

    <header class="cabin__head rise" style="--d: 350ms">
      <p class="label-caps text-primary">01 — Boutique / Intérieur</p>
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
      <ProductCard
        v-if="selected"
        :key="selected.num"
        :product="selected"
        :side="cardSide"
        :object-shown="objectShown"
        @close="selectedNum = null"
      />
    </Transition>

    <Transition name="hint">
      <p v-if="hint" class="cabin__hint label-caps" aria-hidden="true">
        <span class="cabin__hint-arrow">←</span>
        Glisse pour explorer
        <span class="cabin__hint-arrow cabin__hint-arrow--end">→</span>
      </p>
    </Transition>

    <CabinBar class="rise" style="--d: 700ms" :selected-num="selectedNum" @select="toggle" @exit="emit('close')" />

    <!-- Items in flight between the shelf and the product card -->
    <div class="flight" aria-hidden="true">
      <div
        v-for="f in flyers"
        :key="f.id"
        :ref="(el) => setFlyerEl(f.id, el)"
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

    <CabinEntry v-if="entryVisible" ref="entryRef" />
  </div>
</template>

<style scoped>
.cabin {
  --bar-h: 4.5rem; /* phones: height of the chips bar, the product sheet sits above it */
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
  transition: opacity 0.25s ease;
}
/* The sheet (phones) or the left-hand card would cover the title: let it fade out */
.cabin.has-card .cabin__head {
  opacity: 0;
}
.cabin__title {
  margin-top: 0.5rem;
  font-family: var(--font-title);
  font-size: clamp(1.875rem, 8vw, 3.25rem);
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 1;
  text-transform: uppercase;
}
.cabin__lede {
  margin-top: 0.75rem;
  font-size: 1rem;
  color: color-mix(in oklab, var(--foreground) 90%, transparent);
}

/* The single close control */
.cabin__close {
  position: absolute;
  top: 1.25rem;
  right: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border: 1px solid var(--border);
  border-radius: 50%;
  background: oklch(0.13 0.008 155 / 0.6);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: inherit;
  cursor: pointer;
  transition:
    border-color 0.2s,
    color 0.2s;
}
.cabin__close:hover {
  border-color: var(--primary);
  color: var(--primary);
}

/* Staged reveal once the interior is shown (delay set inline with --d). :deep reaches
   the elements rendered by the child components. */
.cabin:not(.is-in) :deep(.rise) {
  opacity: 0;
}
.cabin.is-in :deep(.rise) {
  animation: cabin-rise 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) var(--d, 0ms) both;
}
.cabin.is-in :deep(.rise--pop) {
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

/* Phones: swipe hint floating above the chips bar */
.cabin__hint {
  position: absolute;
  left: 50%;
  bottom: calc(var(--bar-h) + 1rem);
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0;
  padding: 0.6rem 1.1rem;
  translate: -50% 0;
  border: 1px solid color-mix(in oklab, var(--primary) 45%, transparent);
  border-radius: 999px;
  background: oklch(0.13 0.008 155 / 0.75);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: var(--foreground);
  white-space: nowrap;
  pointer-events: none;
}
.cabin__hint-arrow {
  color: var(--primary);
  animation: hint-nudge 1.4s ease-in-out infinite;
}
.cabin__hint-arrow--end {
  animation-name: hint-nudge-end;
}
/* Arrows nudge outwards, towards the direction to swipe */
@keyframes hint-nudge {
  50% {
    translate: -4px 0;
  }
}
@keyframes hint-nudge-end {
  50% {
    translate: 4px 0;
  }
}
.hint-enter-active,
.hint-leave-active {
  transition:
    opacity 0.3s ease,
    translate 0.3s ease;
}
.hint-enter-from,
.hint-leave-to {
  opacity: 0;
  translate: -50% 8px;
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

@media (min-width: 721px) {
  .cabin__hint {
    display: none;
  }
  .cabin__head {
    top: 2rem;
    left: 2.5rem;
  }
  .cabin__close {
    top: 2rem;
    right: 2.5rem;
  }
  .cabin.has-card:not(.card-left) .cabin__head {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cabin.is-in :deep(.rise) {
    animation: none;
  }
  .cabin__head {
    transition: none;
  }
  .cabin__hint-arrow {
    animation: none;
  }
}
</style>
