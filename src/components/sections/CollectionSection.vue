<script setup>
import { computed, ref } from 'vue'
import CabinInterior from '../cabin/CabinInterior.vue'
import SceneSection from '../SceneSection.vue'
import SectionHeading from '../SectionHeading.vue'
import { boutique as boutiqueImg, BOUTIQUE_DOOR, boutiqueInterior, preloadScene } from '../../assets/scenes'
import { warmModelViewer } from '../../composables/modelViewer'
import { site } from '../../config/site'
import { products } from '../../data/products'

const HERO_RATIO = 1672 / 941 // exterior photo width / height
const cabinOpen = ref(false)

// Start fetching the interior photo and the 3D viewer before the click so the entry never waits on them
function warmInterior() {
  preloadScene(boutiqueInterior)
  warmModelViewer()
}

// The enter button is rendered twice (one is hidden by CSS): on the cabin doorway on
// desktop, in the actions row on phones where the doorway sits behind the title.
// The hero photo is object-fit: cover, so the doorway is placed with the same maths.
const doorStyle = {
  '--ratio': HERO_RATIO,
  '--door-x': BOUTIQUE_DOOR.x / 100,
  '--door-y': BOUTIQUE_DOOR.y / 100,
}

// Unique category labels, in order of first appearance
const productCategories = computed(() => [...new Set(products.map((p) => p.category))])
</script>

<template>
  <div>
    <SceneSection :image="boutiqueImg" alt="Cabane en bois dans la jungle, vêtements DinoTeam suspendus à l'intérieur" class="hero">
      <div class="container hero__inner">
        <div class="hero__content animate-rise">
          <p class="label-mono text-primary">01 — Boutique</p>
          <h1 class="hero__title">La collection <span class="text-primary">DinoTeam</span></h1>
          <div class="hero__lede">
            <p class="label-mono text-muted">Présentation de la marque &amp; de la collection — à écrire</p>
            <span class="skeleton-line"></span>
            <span class="skeleton-line skeleton-line--short"></span>
          </div>
          <div class="hero__actions">
            <button
              type="button"
              class="btn btn--leaf btn--xl hero__enter hero__enter--inline"
              @pointerenter="warmInterior"
              @focus="warmInterior"
              @click="cabinOpen = true"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17" />
                <path d="M3 21h18" />
                <path d="M12.5 12h.01" />
              </svg>
              Entrer dans la cabane
            </button>
            <a href="#collection" class="btn btn--trail btn--xl">Voir la collection</a>
          </div>
        </div>
      </div>

      <!-- Desktop: pulsing button right on the cabin doorway -->
      <div class="hero__door" :style="doorStyle">
        <button
          type="button"
          class="btn btn--leaf btn--xl hero__enter hero__enter--door"
          @pointerenter="warmInterior"
          @focus="warmInterior"
          @click="cabinOpen = true"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17" />
            <path d="M3 21h18" />
            <path d="M12.5 12h.01" />
          </svg>
          Entrer dans la cabane
        </button>
      </div>
    </SceneSection>

    <section id="collection" class="collection">
      <div class="container">
        <div class="collection__head">
          <SectionHeading kicker="Aperçu" title="Vêtements &amp; accessoires" />
          <ul class="pills" aria-label="Catégories">
            <li v-for="c in productCategories" :key="c" class="pill label-mono">{{ c }}</li>
          </ul>
        </div>

        <div class="items">
          <article v-for="item in products" :key="item.num" v-reveal class="item">
            <div class="item__photo" :class="{ 'placeholder-zone': !item.photo }">
              <img
                v-if="item.photo"
                :src="item.photo"
                :alt="item.name || item.category"
                loading="lazy"
              />
              <span v-else class="item__placeholder label-mono">
                <svg
                  viewBox="0 0 24 24"
                  width="28"
                  height="28"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="9" cy="9" r="2" />
                  <path d="m21 15-5-5L5 21" />
                </svg>
                Photo produit
              </span>
            </div>
            <div class="item__meta">
              <p class="label-mono text-muted">{{ item.category }}</p>
              <span class="item__price">{{ item.price || '—' }} €</span>
            </div>
            <h3 class="item__name label-mono">{{ item.name || 'Nom du produit' }}</h3>
          </article>
        </div>

        <div v-reveal class="cta bg-forest-gradient">
          <div>
            <h2 class="cta__title">Tailles, prix, panier</h2>
            <p class="cta__text text-muted">La boutique complète s'ouvre dans un nouvel onglet.</p>
          </div>
          <a
            v-if="site.shopUrl"
            :href="site.shopUrl"
            target="_blank"
            rel="noopener"
            class="btn btn--leaf btn--xl cta__btn"
          >
            Accéder à la boutique
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
            <span class="sr-only">(nouvel onglet)</span>
          </a>
          <span v-else class="btn btn--trail btn--xl is-off" aria-disabled="true"
            >Boutique bientôt en ligne</span
          >
        </div>
      </div>
    </section>
  <CabinInterior :open="cabinOpen" @close="cabinOpen = false" />
  </div>
</template>

<style scoped>
.hero {
  min-height: 88svh;
}
.hero__inner {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 88svh;
  padding-top: 7rem;
  padding-bottom: 4rem;
}
.hero__content {
  max-width: 36rem;
}
.hero__title {
  margin-top: 1.25rem;
  font-size: clamp(3rem, 14vw, 6rem);
  font-weight: 900;
  line-height: 1;
  overflow-wrap: break-word;
}
.hero__lede {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  margin-top: 1.5rem;
  max-width: 28rem;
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
/* Enter button: big, glowing, pulsing */
.hero__enter {
  gap: 0.6rem;
  height: 3.5rem;
  padding: 0 2rem;
  font-size: 1rem;
}
.hero__enter--door {
  display: none;
}
.hero__enter--inline {
  position: relative;
  width: 100%;
  justify-content: center;
}
.hero__enter::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: 0 0 0 0 color-mix(in oklab, var(--primary) 60%, transparent);
  animation: enter-pulse 2.4s ease-out infinite;
  pointer-events: none;
}
@keyframes enter-pulse {
  to {
    box-shadow: 0 0 0 1.1rem transparent;
  }
}
/* Doorway layer: mirrors the hero photo's object-fit: cover to find the door */
.hero__door {
  position: absolute;
  inset: 0;
  display: none;
  container-type: size;
  pointer-events: none;
}
.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 2rem;
}
.is-off {
  cursor: not-allowed;
  opacity: 0.6;
  pointer-events: none;
}

.collection {
  scroll-margin-top: 4rem;
  padding: 5rem 0;
  background: var(--background);
}
.collection__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.5rem;
}
.pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.pill {
  padding: 0.375rem 1rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  color: var(--muted-foreground);
}

.items {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2rem 1rem;
  margin-top: 2.5rem;
}
.item__photo {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--muted-foreground);
  transition: border-color 0.3s ease;
}
/* Empty slot: dashed green striped "to be filled" box. Mirrors the global
   .placeholder-zone, which the scoped .item__photo rule would otherwise override. */
.item__photo.placeholder-zone {
  border: 1px dashed oklch(0.86 0.15 132 / 0.45);
  border-radius: 2px;
  background:
    repeating-linear-gradient(135deg, oklch(0.86 0.15 132 / 0.05) 0 10px, transparent 10px 20px),
    oklch(0.17 0.012 155 / 0.7);
  color: oklch(0.86 0.15 132 / 0.85);
}
.item__placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  text-align: center;
}
.item__photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.item:hover .item__photo {
  border-color: var(--primary);
}
.item:hover .item__photo.placeholder-zone {
  border-color: oklch(0.86 0.15 132 / 0.9);
}
.item__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: 1rem;
}
/* Product name as a green dashed tag, same family as the contact chips */
.item__name {
  display: inline-block;
  max-width: 100%;
  margin-top: 0.5rem;
  padding: 0.3rem 0.6rem;
  border: 1px dashed color-mix(in oklab, var(--primary) 50%, transparent);
  border-radius: 2px;
  background: repeating-linear-gradient(
    135deg,
    color-mix(in oklab, var(--primary) 5%, transparent) 0 10px,
    transparent 10px 20px
  );
  color: var(--primary);
  font-weight: 700;
  overflow-wrap: anywhere;
}
.item__price {
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 700;
  white-space: nowrap;
}

.cta {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  margin-top: 4rem;
  padding: 2rem 1.5rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  text-align: center;
}
.cta__title {
  font-size: 2.25rem;
  font-weight: 800;
}
.cta__text {
  margin-top: 0.5rem;
  font-size: 1rem;
}
.cta__btn {
  gap: 0.75rem;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@media (min-width: 768px) {
  .hero__door {
    display: block;
  }
  .hero__enter--inline {
    display: none;
  }
  .hero__enter--door {
    position: absolute;
    /* Slightly below the door centre (on the counter) to stay clear of the title */
    top: calc(50cqh + (var(--door-y) + 0.08 - 0.5) * max(100cqh, 100cqw / var(--ratio)));
    left: calc(50cqw + (var(--door-x) - 0.5) * max(100cqw, 100cqh * var(--ratio)));
    display: inline-flex;
    translate: -50% -50%;
    pointer-events: auto;
  }
  .hero__enter--door:hover {
    translate: -50% calc(-50% - 2px);
  }
  .cta {
    flex-direction: row;
    padding: 3rem;
    text-align: left;
  }
  .cta__title {
    font-size: 2.75rem;
  }
}
@media (min-width: 1024px) {
  .items {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 2rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .hero__enter::after {
    animation: none;
  }
}
</style>
