<script setup>
import SceneSection from '../SceneSection.vue'
import { boutique as boutiqueImg } from '../../assets/scenes'
import { site } from '../../config/site'

// Brand account first, Enzo's account as a fallback
const instagram = site.socials.instagramDinoteam || site.socials.instagram
</script>

<template>
  <SceneSection
    :image="boutiqueImg"
    alt="Cabane en bois dans la jungle, encore fermée"
    :side="false"
    class="hatch"
  >
    <div class="container hatch__inner">
      <div class="hatch__card glass animate-rise">
        <p class="label-caps text-primary">01 — Boutique</p>

        <!-- Cracked egg that wobbles, as if about to hatch -->
        <svg
          class="hatch__egg"
          viewBox="0 0 64 80"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M32 4C18 4 6 26 6 46c0 17 11.5 30 26 30s26-13 26-30C58 26 46 4 32 4Z" />
          <path class="hatch__crack" d="M14 40l8 6 6-8 7 9 6-7 9 5" />
          <circle cx="22" cy="58" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="41" cy="22" r="1.8" fill="currentColor" stroke="none" />
          <circle cx="44" cy="60" r="1.6" fill="currentColor" stroke="none" />
        </svg>

        <h1 class="hatch__title">Éclosion <span class="text-primary">en cours</span></h1>
        <p class="hatch__text">
          La boutique DinoTeam est en train d'éclore. Vêtements et accessoires arrivent très
          bientôt : reste à l'affût !
        </p>

        <div class="hatch__actions">
          <RouterLink to="/" class="btn btn--leaf btn--xl">Découvrir le coaching</RouterLink>
          <a
            v-if="instagram"
            :href="instagram"
            target="_blank"
            rel="noopener"
            class="btn btn--trail btn--xl"
          >
            Suivre l'éclosion sur Instagram
            <span class="sr-only">(nouvel onglet)</span>
          </a>
        </div>
      </div>
    </div>
  </SceneSection>
</template>

<style scoped>
.hatch {
  min-height: 100svh;
}
.hatch__inner {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100svh;
  padding-top: 7rem;
  padding-bottom: 4rem;
}
.hatch__card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  max-width: 36rem;
  padding: 2.5rem 1.5rem;
  border: 1px solid color-mix(in oklab, var(--primary) 35%, transparent);
  border-radius: var(--radius);
  /* Darker than .glass alone: the cabin photo behind is busy */
  background-color: oklch(0.13 0.008 155 / 0.72);
  text-align: center;
}
.hatch__egg {
  width: 4.5rem;
  height: auto;
  color: var(--primary);
  filter: drop-shadow(0 0 12px color-mix(in oklab, var(--primary) 45%, transparent));
  transform-origin: 50% 95%;
  animation: hatch-wobble 2.8s ease-in-out infinite;
}
.hatch__crack {
  stroke-dasharray: 60;
  stroke-dashoffset: 60;
  animation: hatch-crack 1.4s 0.4s ease-out forwards;
}
@keyframes hatch-wobble {
  0%,
  60%,
  100% {
    rotate: 0deg;
  }
  68% {
    rotate: -8deg;
  }
  76% {
    rotate: 7deg;
  }
  84% {
    rotate: -4deg;
  }
  92% {
    rotate: 2deg;
  }
}
@keyframes hatch-crack {
  to {
    stroke-dashoffset: 0;
  }
}
.hatch__title {
  font-family: var(--font-title);
  font-size: clamp(2rem, 9vw, 3.5rem);
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 1;
  text-transform: uppercase;
}
.hatch__text {
  max-width: 28rem;
  font-size: 1.0625rem;
  color: color-mix(in oklab, var(--foreground) 85%, transparent);
}
.hatch__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 0.5rem;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
@media (min-width: 640px) {
  .hatch__card {
    padding: 3rem 3.5rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .hatch__egg {
    animation: none;
  }
  .hatch__crack {
    animation: none;
    stroke-dashoffset: 0;
  }
}
</style>
