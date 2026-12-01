<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { boutiqueInterior, INTERIOR_RATIO, SCENE_SIZES } from '../../assets/scenes'
import { prefersReducedMotion } from '../../composables/itemFlight'
import { wait } from '../../composables/animate'
import { products } from '../../data/products'

// Interior photo with the shelf "holes" and the % hotspots pinned to the image.
// On phones the photo is wider than the screen: the pan wrapper scrolls horizontally
// (and, programmatically only, vertically) so a selected item can be brought into view.
defineProps({
  holeNums: { type: Array, default: () => [] },
  selectedNum: { type: String, default: null },
})
const emit = defineEmits(['select', 'interact'])

const PHONE = '(max-width: 720px)'
const SCROLL_MAX_MS = 800 // fallback when `scrollend` is not supported
const BAR_PX = 76 // bottom bar height, below the sheet
// Opening tour on phones: [target, duration ms, pause after ms]; the photo is wider
// than the screen, so it glides to each edge to show every item, then comes back.
const TOUR = [
  ['start', 900, 250],
  ['end', 1800, 250],
  ['center', 1000, 0],
]

const pan = ref(null)
const stage = ref(null)
const img = ref(null)

const isPhone = () => window.matchMedia(PHONE).matches

/** Resolves once the interior photo is decoded (or decoding is unsupported/failed). */
const decode = () => (typeof img.value?.decode === 'function' ? img.value.decode().catch(() => {}) : Promise.resolve())

/** Scroll offsets that centre the photo in the viewport. */
function centerOffsets() {
  return {
    left: Math.max(0, (stage.value.offsetWidth - pan.value.clientWidth) / 2),
    top: Math.max(0, (stage.value.offsetHeight - pan.value.clientHeight) / 2),
  }
}

function scrollTo(target, smooth) {
  stopTour()
  const el = pan.value
  if (!el) return Promise.resolve()
  const left = Math.round(target.left)
  const top = Math.round(target.top)
  if (Math.abs(el.scrollLeft - left) < 2 && Math.abs(el.scrollTop - top) < 2) return Promise.resolve()
  if (!smooth || prefersReducedMotion()) {
    el.scrollTo({ left, top, behavior: 'instant' })
    return Promise.resolve()
  }
  const done = new Promise((resolve) => el.addEventListener('scrollend', resolve, { once: true }))
  el.scrollTo({ left, top, behavior: 'smooth' })
  return Promise.race([done, wait(SCROLL_MAX_MS)])
}

function center(smooth = false) {
  if (pan.value && stage.value) return scrollTo(centerOffsets(), smooth)
}

/** Phone only: scrolls so the item's hotspot sits in the free area above the sheet. */
function panTo(num, smooth = true) {
  const p = products.find((x) => x.num === num)
  if (!p || !isPhone() || !pan.value || !stage.value) return Promise.resolve()
  const view = pan.value
  const free = view.clientHeight * 0.4 - BAR_PX // area left above the 60svh sheet
  const wantY = Math.max(96, free * 0.5)
  const maxLeft = stage.value.offsetWidth - view.clientWidth
  const maxTop = view.scrollHeight - view.clientHeight
  const left = (p.spot.x / 100) * stage.value.offsetWidth - view.clientWidth / 2
  const top = (p.spot.y / 100) * stage.value.offsetHeight - wantY
  return scrollTo({ left: Math.min(Math.max(0, left), maxLeft), top: Math.min(Math.max(0, top), maxTop) }, smooth)
}

// Any programmatic scroll or user gesture bumps the id, which stops a running tour
let tourId = 0
function stopTour() {
  tourId++
}

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)

/** Eased horizontal glide (native smooth scroll has no duration control). Resolves false if interrupted. */
function glide(left, ms, id) {
  return new Promise((resolve) => {
    const el = pan.value
    if (!el) return resolve(false)
    const from = el.scrollLeft
    const start = performance.now()
    const step = (now) => {
      if (id !== tourId || !pan.value) return resolve(false)
      const t = Math.min(1, (now - start) / ms)
      el.scrollLeft = from + (left - from) * easeInOut(t)
      if (t < 1) requestAnimationFrame(step)
      else resolve(true)
    }
    requestAnimationFrame(step)
  })
}

/** Phone only: sweeps the photo edge to edge once, so every hotspot is seen. */
async function tour() {
  if (!isPhone() || prefersReducedMotion() || !pan.value || !stage.value) return
  const maxLeft = stage.value.offsetWidth - pan.value.clientWidth
  if (maxLeft < 8) return
  const id = ++tourId
  const targets = { start: 0, end: maxLeft, center: centerOffsets().left }
  for (const [key, ms, pause] of TOUR) {
    if (!(await glide(targets[key], ms, id))) return
    if (pause) await wait(pause)
    if (id !== tourId) return
  }
}

/** First touch / click / wheel on the photo: the user takes over. */
function onUserInput() {
  stopTour()
  emit('interact')
}

function onResize() {
  center()
}

onMounted(() => {
  center()
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  stopTour()
  window.removeEventListener('resize', onResize)
})

defineExpose({
  pan,
  decode,
  panEnabled: isPhone,
  panTo,
  panHome: () => center(true),
  tour,
  stopTour,
})
</script>

<template>
  <div
    ref="pan"
    class="pan"
    :style="{ '--ratio': INTERIOR_RATIO }"
    @touchstart.passive="onUserInput"
    @pointerdown="onUserInput"
    @wheel.passive="onUserInput"
  >
    <div ref="stage" class="stage">
      <img
        ref="img"
        :src="boutiqueInterior.src"
        :srcset="boutiqueInterior.srcset"
        :sizes="SCENE_SIZES"
        alt="Intérieur de la cabane DinoTeam"
        class="stage__img"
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
        @click="emit('select', p.num)"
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
    <!-- Room to scroll the shelves above the sheet (phones only) -->
    <div class="pan__spacer" aria-hidden="true"></div>
  </div>
</template>

<style scoped>
.pan {
  position: absolute;
  inset: 0;
  overflow: hidden;
  scrollbar-width: none;
}
.pan::-webkit-scrollbar {
  display: none;
}
.stage {
  position: relative;
  /* Cover the viewport while keeping the image ratio, so % hotspots stay pinned */
  width: max(100vw, calc(100svh * var(--ratio)));
  height: max(100svh, calc(100vw / var(--ratio)));
}
.pan__spacer {
  display: none;
}
.stage__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: fill;
}

/* Shelf spot left empty while the item is out: a soft, feathered darkening, no outline */
.hole {
  position: absolute;
  opacity: 0;
  transition: opacity 0.35s ease;
  pointer-events: none;
}
/* Overflows the crop a little (the host keeps the exact crop rect, used by the flights) */
.hole::before {
  content: '';
  position: absolute;
  inset: -14%;
  background: radial-gradient(ellipse at center, oklch(0.04 0.01 155 / 0.85), oklch(0.04 0.01 155 / 0.5) 70%);
  backdrop-filter: blur(5px) brightness(0.5);
  -webkit-backdrop-filter: blur(5px) brightness(0.5);
  mask-image:
    linear-gradient(to right, transparent, #000 25%, #000 75%, transparent),
    linear-gradient(to bottom, transparent, #000 25%, #000 75%, transparent);
  mask-composite: intersect;
  -webkit-mask-image:
    linear-gradient(to right, transparent, #000 25%, #000 75%, transparent),
    linear-gradient(to bottom, transparent, #000 25%, #000 75%, transparent);
  -webkit-mask-composite: source-in;
}
.hole.is-on {
  opacity: 1;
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
    opacity 0.3s,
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
.spot:focus-visible .spot__dot {
  background: var(--primary);
  color: var(--primary-foreground);
  scale: 1.08;
}
/* Card open: the "+" fades out (its slot is kept so the pill does not move), the pill stays lit */
.spot.is-active .spot__dot {
  opacity: 0;
  scale: 0.6;
}
.spot.is-active .spot__dot::after {
  animation: none;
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

@media (max-width: 720px) {
  .pan {
    overflow-x: auto;
    overscroll-behavior: contain;
    touch-action: pan-x;
  }
  .pan__spacer {
    display: block;
    height: 60svh;
  }
}

@media (prefers-reduced-motion: reduce) {
  .spot__dot::after {
    animation: none;
  }
  .hole,
  .spot__dot {
    transition: none;
  }
}
</style>
