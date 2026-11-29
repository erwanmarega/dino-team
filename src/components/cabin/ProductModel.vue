<script setup>
import { onMounted, ref } from 'vue'
import { loadModelViewer } from '../../composables/modelViewer'
import { prefersReducedMotion } from '../../composables/itemFlight'

// Real 3D model (<model-viewer>, loaded lazily). Emits `load` once the model is
// displayable and `error` if the module or the .glb fails: the parent keeps its fallback.
defineProps({
  src: { type: String, required: true },
  alt: { type: String, default: '' },
})
const emit = defineEmits(['load', 'error'])

const ready = ref(false) // module loaded: the custom element is defined
const touched = ref(false)
const autoRotate = !prefersReducedMotion()

onMounted(async () => {
  try {
    await loadModelViewer()
    ready.value = true
  } catch {
    emit('error')
  }
})
</script>

<template>
  <div class="model" @pointerdown="touched = true">
    <model-viewer
      v-if="ready"
      class="model__viewer"
      :src="src"
      :alt="alt"
      camera-controls
      touch-action="pan-y"
      :auto-rotate="autoRotate ? '' : null"
      interaction-prompt="none"
      shadow-intensity="1"
      exposure="0.9"
      environment-image="neutral"
      loading="eager"
      disable-zoom
      @load="emit('load')"
      @error="emit('error')"
    ></model-viewer>
    <span v-if="ready && !touched" class="model__hint label-mono" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 12a9 9 0 1 1-3-6.7" />
        <path d="M21 4v5h-5" />
      </svg>
      Tourne-moi
    </span>
  </div>
</template>

<style scoped>
.model {
  position: relative;
  width: 100%;
  height: 100%;
}
.model__viewer {
  display: block;
  width: 100%;
  height: 100%;
  background: transparent;
  --poster-color: transparent;
  --progress-bar-color: transparent;
  outline: none;
}
.model__viewer:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
  border-radius: 6px;
}
.model__hint {
  position: absolute;
  bottom: 0;
  left: 50%;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  translate: -50% 0;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  background: oklch(0.13 0.008 155 / 0.7);
  color: var(--muted-foreground);
  font-size: 0.6rem;
  pointer-events: none;
}
</style>
