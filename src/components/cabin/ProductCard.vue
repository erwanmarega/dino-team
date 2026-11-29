<script setup>
import { computed, ref } from 'vue'
import ProductModel from './ProductModel.vue'
import ProductObject from './ProductObject.vue'
import { site } from '../../config/site'

// Product card: side panel on desktop (opposite side of the item), bottom sheet on phones.
// The photo slot is the landing spot of the flight: it first shows the crop as a fake-3D
// object (ProductObject), then cross-fades to the real 3D model once it has loaded.
// If the model is missing or fails, the fake-3D object stays.
const props = defineProps({
  product: { type: Object, required: true },
  // The flying crop has landed in the slot
  objectShown: { type: Boolean, default: false },
  side: { type: String, default: 'right' },
})
const emit = defineEmits(['close'])

const modelState = ref('loading') // loading | ready | failed
const modelVisible = computed(() => props.objectShown && modelState.value === 'ready')
const shopLink = computed(() => props.product.url || site.shopUrl)
</script>

<template>
  <aside class="panel" :class="`panel--${side}`" aria-label="Fiche produit">
    <button type="button" class="panel__back label-mono" aria-label="Fermer la fiche" @click="emit('close')">
      <span aria-hidden="true">←</span> Retour
    </button>

    <div class="panel__media">
      <div class="panel__photo">
        <div class="panel__fallback" :class="{ 'is-hidden': modelVisible }">
          <ProductObject :product="product" :shown="objectShown" />
        </div>
        <div
          v-if="product.model && modelState !== 'failed'"
          class="panel__model"
          :class="{ 'is-visible': modelVisible }"
          :inert="modelVisible ? null : ''"
        >
          <ProductModel
            :src="product.model"
            :alt="product.name || product.category"
            @load="modelState = 'ready'"
            @error="modelState = 'failed'"
          />
        </div>
      </div>
      <p v-if="!product.photo" class="panel__soon label-mono text-muted">Photo officielle à venir</p>
    </div>

    <div class="panel__body">
      <p class="label-mono text-primary">{{ product.category }}</p>
      <h3 v-if="product.name" class="panel__name">{{ product.name }}</h3>
      <h3 v-else class="panel__name"><span class="tag label-mono">Nom du produit à compléter</span></h3>

      <p v-if="product.price" class="panel__price">{{ product.price }} €</p>
      <p v-else class="panel__price"><span class="tag label-mono">Prix à compléter</span></p>

      <p v-if="product.description" class="panel__desc">{{ product.description }}</p>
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
</template>

<style scoped>
/* Phones: bottom sheet above the chips bar */
.panel {
  position: absolute;
  right: 0;
  bottom: calc(var(--bar-h, 4.5rem) + env(safe-area-inset-bottom));
  left: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-height: 60svh;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0.75rem 1rem 1.25rem;
  border: 1px solid var(--border);
  border-bottom: 0;
  border-radius: var(--radius) var(--radius) 0 0;
  background: oklch(0.13 0.008 155 / 0.92);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: var(--shadow-card);
}
.panel__back {
  align-self: flex-start;
  padding: 0.35rem 0.25rem;
  border: 0;
  background: none;
  color: var(--muted-foreground);
  font-weight: 700;
  cursor: pointer;
  transition: color 0.2s;
}
.panel__back:hover {
  color: var(--primary);
}
.panel__media {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 0.35rem;
}
/* Slot the item lands in: ProductObject / ProductModel fill it (no overflow clipping, it is 3D) */
.panel__photo {
  position: relative;
  width: 100%;
  height: min(32svh, 16rem);
}
.panel__fallback,
.panel__model {
  position: absolute;
  inset: 0;
  transition: opacity 0.5s ease;
}
.panel__fallback.is-hidden {
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.5s ease,
    visibility 0s 0.5s;
}
.panel__model {
  opacity: 0;
  pointer-events: none;
}
.panel__model.is-visible {
  opacity: 1;
  pointer-events: auto;
}
.panel__soon {
  font-size: 0.65rem;
  text-align: center;
}
.panel__body {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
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
  transform: translateY(2.5rem);
}

@media (min-width: 721px) {
  .panel {
    top: 50%;
    bottom: auto;
    left: auto;
    right: 2.5rem;
    width: 24rem;
    max-height: calc(100svh - 12rem);
    padding: 1rem 1.25rem 1.25rem;
    border-bottom: 1px solid var(--border);
    border-radius: var(--radius);
    transform: translateY(-50%);
  }
  /* Opposite side of the selected item, so its hotspot stays visible */
  .panel--left {
    right: auto;
    left: 2.5rem;
  }
  .panel__photo {
    height: auto;
    aspect-ratio: 4 / 3;
  }
  .panel-enter-from,
  .panel-leave-to {
    transform: translate(2rem, -50%);
  }
  .panel--left.panel-enter-from,
  .panel--left.panel-leave-to {
    transform: translate(-2rem, -50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .panel-enter-active,
  .panel-leave-active,
  .panel__fallback,
  .panel__model {
    transition: none;
  }
}
</style>
