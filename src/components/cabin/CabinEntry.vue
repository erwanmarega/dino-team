<script setup>
import { ref } from 'vue'
import { boutique, BOUTIQUE_DOOR, SCENE_SIZES } from '../../assets/scenes'
import { cancelAll, play } from '../../composables/animate'

// Exterior zoom layer (phase A of the entry): starts looking like the hero (same veil),
// then the veil lifts as the camera pushes through the doorway.
const ZOOM_MS = 900
const ENTRY_FADE_MS = 300
const ZOOM_SCALE = 3.2

const doorOrigin = `${BOUTIQUE_DOOR.x}% ${BOUTIQUE_DOOR.y}%`

const root = ref(null)
const img = ref(null)
const dark = ref(null)
const veil = ref(null)
const anims = new Set()

/** Fades in and zooms into the doorway. Resolves true when the zoom has completed. */
function zoom() {
  const opts = { duration: ZOOM_MS, delay: ENTRY_FADE_MS, easing: 'cubic-bezier(0.7, 0, 0.3, 1)', fill: 'both' }
  play(root.value, [{ opacity: 0 }, { opacity: 1 }], { duration: ENTRY_FADE_MS, easing: 'ease-out' }, anims)
  play(
    img.value,
    [
      { transform: 'scale(1.05)', filter: 'blur(0px)' },
      { transform: `scale(${ZOOM_SCALE})`, filter: 'blur(6px)' },
    ],
    opts,
    anims,
  )
  play(veil.value, [{ opacity: 1 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], opts, anims)
  return play(dark.value, [{ opacity: 0 }, { opacity: 0.2, offset: 0.6 }, { opacity: 1 }], opts, anims)
}

/** Fades the whole layer out (the interior is revealed behind it). */
function fadeOut(ms) {
  return play(root.value, [{ opacity: 1 }, { opacity: 0 }], { duration: ms }, anims)
}

const cancel = () => cancelAll(anims)

defineExpose({ zoom, fadeOut, cancel })
</script>

<template>
  <div ref="root" class="entry" aria-hidden="true">
    <img
      ref="img"
      :src="boutique.src"
      :srcset="boutique.srcset"
      :sizes="SCENE_SIZES"
      alt=""
      class="entry__img"
      :style="{ transformOrigin: doorOrigin }"
    />
    <div ref="veil" class="entry__veil">
      <div class="entry__layer bg-canopy"></div>
      <div class="entry__layer bg-side-fade"></div>
    </div>
    <div ref="dark" class="entry__dark"></div>
  </div>
</template>

<style scoped>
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
  background: radial-gradient(ellipse at v-bind(doorOrigin), oklch(0.08 0.01 155 / 0.7), oklch(0.05 0.005 155));
}
</style>
