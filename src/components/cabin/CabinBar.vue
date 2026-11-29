<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { prefersReducedMotion } from '../../composables/itemFlight'
import { products } from '../../data/products'

// Bottom bar: explicit exit (hidden on phones, the top-right x does the job) and the
// category chips, a horizontal scroller with edge fades.
const props = defineProps({
  selectedNum: { type: String, default: null },
})
const emit = defineEmits(['select', 'exit'])

const list = ref(null)
const fade = ref({ left: false, right: false })

function updateFade() {
  const el = list.value
  if (!el) return
  fade.value = {
    left: el.scrollLeft > 4,
    right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
  }
}

function reveal(num) {
  const el = list.value
  const chip = el?.querySelector(`[data-num="${num}"]`)
  if (!chip) return
  const left = chip.offsetLeft - (el.clientWidth - chip.offsetWidth) / 2
  el.scrollTo({ left, behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
}

watch(
  () => props.selectedNum,
  (num) => num && nextTick(() => reveal(num)),
)

onMounted(() => {
  updateFade()
  window.addEventListener('resize', updateFade)
})
onBeforeUnmount(() => window.removeEventListener('resize', updateFade))
</script>

<template>
  <div class="bar">
    <button type="button" class="btn btn--trail bar__exit" @click="emit('exit')">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17" />
        <path d="M3 21h18" />
        <path d="M12.5 12h.01" />
      </svg>
      Sortir de la cabane
    </button>
    <ul
      ref="list"
      class="chips"
      aria-label="Catégories"
      :style="{ '--fade-l': fade.left ? '1.75rem' : '0px', '--fade-r': fade.right ? '1.75rem' : '0px' }"
      @scroll.passive="updateFade"
    >
      <li v-for="p in products" :key="p.num">
        <button
          type="button"
          class="chip label-mono"
          :class="{ 'is-active': selectedNum === p.num }"
          :data-num="p.num"
          :aria-pressed="selectedNum === p.num"
          @click="emit('select', p.num)"
        >
          {{ p.category }}
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.bar {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column-reverse;
  gap: 0.75rem;
  padding: 0 0 calc(1rem + env(safe-area-inset-bottom));
  pointer-events: none;
}
.bar > * {
  pointer-events: auto;
}
.bar__exit {
  display: none;
  align-self: flex-start;
}
.chips {
  position: relative;
  display: flex;
  gap: 0.5rem;
  margin: 0;
  padding: 0.25rem 1rem;
  list-style: none;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-mask-image: linear-gradient(to right, transparent, #000 var(--fade-l, 0px), #000 calc(100% - var(--fade-r, 0px)), transparent);
  mask-image: linear-gradient(to right, transparent, #000 var(--fade-l, 0px), #000 calc(100% - var(--fade-r, 0px)), transparent);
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

@media (min-width: 721px) {
  .bar {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: end;
    padding: 0 2.5rem 2rem;
  }
  .bar__exit {
    display: inline-flex;
    grid-column: 1;
  }
  .chips {
    grid-column: 2;
    max-width: 100%;
    padding-inline: 0.25rem;
  }
}
</style>
