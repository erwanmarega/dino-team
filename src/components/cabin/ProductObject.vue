<script setup>
import { computed, ref } from 'vue'
import ItemCrop from './ItemCrop.vue'
import { cropAspect, FIT_H, FIT_W, prefersReducedMotion } from '../../composables/itemFlight'

// The product as a small 3D object: idle float, pointer tilt, thickness layers
// and a sheen on reveal. Fills its parent, which must have a definite size.
const props = defineProps({
  product: { type: Object, required: true },
  // False while the item is still flying in: stays invisible but laid out
  shown: { type: Boolean, default: false },
})

const MAX_TILT = 18
const tilt = ref({ x: 0, y: 0 })

const vars = computed(() => ({
  '--a': cropAspect(props.product),
  '--fit-w': `${FIT_W * 100}cqw`,
  '--fit-h': `${FIT_H * 100}cqh`,
  '--rx': `${tilt.value.x}deg`,
  '--ry': `${tilt.value.y}deg`,
}))

function onMove(e) {
  if (prefersReducedMotion()) return
  const r = e.currentTarget.getBoundingClientRect()
  const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2))
  const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2))
  tilt.value = { x: -ny * MAX_TILT, y: nx * MAX_TILT }
}
function reset() {
  tilt.value = { x: 0, y: 0 }
}
</script>

<template>
  <div
    class="obj"
    :class="{ 'is-shown': shown }"
    :style="vars"
    role="img"
    :aria-label="product.name || product.category"
    @pointermove="onMove"
    @pointerleave="reset"
    @pointercancel="reset"
  >
    <span class="obj__ground" aria-hidden="true"></span>
    <div class="obj__tilt">
      <div class="obj__float">
        <div class="obj__body" aria-hidden="true">
          <ItemCrop :product="product" class="obj__layer obj__layer--back" />
          <ItemCrop :product="product" class="obj__layer obj__layer--mid" />
          <ItemCrop :product="product" class="obj__layer obj__layer--front" />
          <span class="obj__sheen"></span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.obj {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  container-type: size;
  perspective: 900px;
  opacity: 0;
}
.obj.is-shown {
  opacity: 1;
}
.obj__tilt,
.obj__float,
.obj__body {
  transform-style: preserve-3d;
}
.obj__tilt {
  transform: rotateX(var(--rx)) rotateY(var(--ry));
  transition: transform 0.15s ease-out;
}
.obj.is-shown .obj__float {
  animation: obj-float 6s ease-in-out infinite;
}
.obj__body {
  position: relative;
  width: min(var(--fit-w), calc(var(--fit-h) * var(--a)));
  aspect-ratio: var(--a);
}
.obj__layer {
  position: absolute;
  inset: 0;
}
.obj__layer--back {
  transform: translateZ(-12px);
  filter: brightness(0.3);
}
.obj__layer--mid {
  transform: translateZ(-6px);
  filter: brightness(0.5);
}
.obj__sheen {
  position: absolute;
  inset: 0;
  opacity: 0;
  transform: translateZ(1px);
  background: linear-gradient(105deg, transparent 38%, rgb(255 255 255 / 0.4) 50%, transparent 62%);
  background-size: 260% 100%;
  background-position: 120% 0;
  pointer-events: none;
}
.obj.is-shown .obj__sheen {
  animation: obj-sheen 1s ease-out 0.1s both;
}
.obj__ground {
  position: absolute;
  bottom: 4%;
  left: 50%;
  width: 62%;
  height: 8%;
  translate: -50% 0;
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgb(0 0 0 / 0.55), transparent 70%);
  filter: blur(3px);
}
.obj.is-shown .obj__ground {
  animation: obj-shadow 6s ease-in-out infinite;
}

@keyframes obj-float {
  0%,
  50%,
  100% {
    transform: translateY(0) rotateY(0deg);
  }
  25% {
    transform: translateY(-6px) rotateY(14deg);
  }
  75% {
    transform: translateY(-6px) rotateY(-14deg);
  }
}
@keyframes obj-shadow {
  0%,
  50%,
  100% {
    scale: 1 1;
    opacity: 1;
  }
  25%,
  75% {
    scale: 0.88 0.9;
    opacity: 0.7;
  }
}
@keyframes obj-sheen {
  0% {
    opacity: 1;
    background-position: 120% 0;
  }
  100% {
    opacity: 0;
    background-position: -20% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .obj {
    transition: opacity 0.25s ease;
  }
  .obj.is-shown .obj__float,
  .obj.is-shown .obj__ground,
  .obj.is-shown .obj__sheen {
    animation: none;
  }
  .obj__tilt {
    transition: none;
  }
}
</style>
