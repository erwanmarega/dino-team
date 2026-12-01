<script setup>
import SectionHeading from '../SectionHeading.vue'
import BookingLink from '../BookingLink.vue'
import { fiches, options } from '../../data/offers'
import { useSwipeTrack } from '../../composables/useSwipeTrack'

// Phones: the fiches form a swipe strip (see CSS) driven by the dots
const { track, active, onScroll, goTo } = useSwipeTrack(() => fiches.length)
</script>

<template>
  <section id="fiches" class="coaching">
    <div class="container">
      <SectionHeading v-reveal kicker="II · Accompagnement">
        <template #title>À chacun sa façon <span class="text-primary">d'évoluer</span></template>
        <span class="coaching__lead">
          Chaque accompagnement est unique, car il est avant tout adapté à TOI ! Tes objectifs, tes
          besoins, tes préférences et ton quotidien sont au cœur de notre démarche. Tout commence
          par une rencontre, un premier échange et un bilan personnalisé.
        </span>
      </SectionHeading>

      <div
        ref="track"
        class="fiches"
        role="region"
        aria-label="Accompagnements, faire défiler horizontalement"
        tabindex="0"
        @scroll.passive="onScroll"
      >
        <article
          v-for="(fiche, i) in fiches"
          :id="`fiche-${fiche.num}`"
          :key="fiche.num"
          v-reveal="i * 140"
          class="fiche"
          :class="{
            'fiche--featured shadow-glow': fiche.featured,
            'fiche--upcoming': fiche.upcoming,
          }"
        >
          <div class="fiche__content">
            <div class="fiche__meta label-mono">
              <span class="text-primary">Fiche n°{{ fiche.num }}</span>
              <span class="text-muted">{{ fiche.kind }}</span>
            </div>
            <h3 class="fiche__title">
              {{ fiche.title }}
              <span v-if="fiche.nickname" class="fiche__nickname label-mono text-primary">{{
                fiche.nickname
              }}</span>
            </h3>
            <p class="text-muted">{{ fiche.text }}</p>
            <dl class="fiche__details">
              <template v-for="[term, value] in fiche.details" :key="term">
                <dt class="label-mono text-muted">{{ term }}</dt>
                <dd>{{ value }}</dd>
              </template>
            </dl>
            <p v-if="fiche.perk" class="fiche__perk label-mono">{{ fiche.perk }}</p>
          </div>
          <span v-if="fiche.upcoming" class="fiche__banner label-mono" aria-hidden="true">{{
            fiche.banner
          }}</span>
          <span v-if="fiche.upcoming" class="sr-only">Offre à venir, pas encore disponible.</span>
        </article>
      </div>

      <div class="swipe-dots">
        <button
          v-for="(fiche, i) in fiches"
          :key="fiche.num"
          type="button"
          class="swipe-dots__dot"
          :class="{ 'swipe-dots__dot--on': active === i }"
          :aria-label="`Afficher la fiche ${fiche.title}`"
          :aria-current="active === i ? 'true' : undefined"
          @click="goTo(i)"
        ></button>
      </div>

      <div v-reveal class="options">
        <h3 class="options__title">Au-delà de l'entraînement</h3>
        <ul class="options__list">
          <li v-for="o in options" :key="o.title" class="option">
            <div class="option__main">
              <span class="option__name">{{ o.title }}</span>
              <span class="text-muted option__text">{{ o.text }}</span>
              <small v-if="o.note" class="text-muted option__note">{{ o.note }}</small>
            </div>
            <span class="label-mono text-primary option__tag">{{ o.tag }}</span>
          </li>
        </ul>
      </div>

      <div v-reveal class="coaching__cta">
        <p class="coaching__cta-text">Et si ton aventure commençait aujourd'hui ?</p>
        <BookingLink class="btn btn--leaf btn--xl">Réserver mon bilan gratuit</BookingLink>
        <p class="label-mono text-muted">Sans engagement · 30 min</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.coaching {
  position: relative;
  padding: 6rem 0;
  background: var(--background);
  scroll-margin-top: 4rem;
}
.coaching__lead {
  color: var(--foreground);
}
.fiches {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: 1rem;
  margin-top: 3rem;
}
.swipe-dots {
  display: none;
}
/* Phones: one fiche at a time with the next one peeking in, instead of a
   1000px-tall stack. Bleeds to the screen edges (container padding). */
@media (max-width: 639px) {
  .fiches {
    display: flex;
    margin-inline: -1.5rem;
    padding: 0.5rem 1.5rem;
    margin-top: 2.25rem;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: 1.5rem;
    scrollbar-width: none;
  }
  .fiches::-webkit-scrollbar {
    display: none;
  }
  .fiches:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: -2px;
  }
  .fiches > .fiche {
    flex: 0 0 85%;
    scroll-snap-align: start;
  }
  /* The scroller clips the glow into a hard edge: keep only the green border */
  .fiches > .fiche--featured {
    box-shadow: none;
  }
  .swipe-dots {
    display: flex;
    margin-top: 0.25rem;
  }
}
.fiche {
  position: relative;
  overflow: hidden;
  padding: 1.5rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--card);
  scroll-margin-top: 100px;
}
.fiche__content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
}
.fiche--upcoming {
  border-color: var(--border);
}
.fiche--upcoming .fiche__content {
  opacity: 0.55;
  filter: grayscale(1);
}
.fiche__banner {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 150%;
  padding: 0.6rem 0;
  font-size: 0.875rem;
  font-weight: 700;
  text-align: center;
  background: var(--primary);
  color: var(--primary-foreground);
  transform: translate(-50%, -50%) rotate(-25deg);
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
.fiche--featured {
  border-color: color-mix(in oklab, var(--primary) 60%, transparent);
}
.fiche__meta {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
}
.fiche__title {
  font-size: 1.875rem;
  font-weight: 700;
}
.fiche__details {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.5rem 1rem;
  margin: auto 0 0;
  padding-top: 1.25rem;
  border-top: 1px solid var(--border);
  font-size: 0.875rem;
}
.fiche__details dd {
  margin: 0;
  font-weight: 500;
}
.fiche__nickname {
  display: block;
  margin-top: 0.375rem;
  font-size: 0.8125rem;
  font-weight: 400;
  letter-spacing: 0.12em;
}
/* Bottom-right badge under the details (e.g. tax credit) */
.fiche__perk {
  align-self: flex-end;
  margin: -0.25rem 0 0;
  padding: 0.25rem 0.625rem;
  border: 1px solid color-mix(in oklab, var(--primary) 60%, transparent);
  border-radius: 999px;
  font-size: 0.6875rem;
  color: var(--primary);
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .fiche:not(.fiche--upcoming):hover {
    translate: 0 -4px;
  }
}
/* Fiche targeted by its anchor (#fiche-01…) */
.fiche:target {
  animation: fiche-ping 1.4s ease-out;
}
@keyframes fiche-ping {
  0%,
  30% {
    box-shadow: 0 0 0 3px var(--primary);
  }
  100% {
    box-shadow: 0 0 0 3px transparent;
  }
}
@media (prefers-reduced-motion: reduce) {
  .fiche:target {
    animation: none;
    box-shadow: 0 0 0 3px var(--primary);
  }
}

.options {
  margin-top: 3rem;
}
/* Phones: one bordered list with dividers instead of separate cards */
@media (max-width: 639px) {
  .options {
    margin-top: 2.5rem;
  }
  .options .options__list {
    gap: 0;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--card);
  }
  .options .option {
    border: 0;
    border-radius: 0;
    background: none;
  }
  .options .option + .option {
    border-top: 1px solid var(--border);
  }
  /* Title + tag on one row, description below at full width */
  .options .option {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.25rem 0.75rem;
  }
  .options .option__main {
    display: contents;
  }
  .options .option__text {
    grid-column: 1 / -1;
    grid-row: 2;
  }
  .options .option__note {
    grid-column: 1 / -1;
    grid-row: 3;
  }
}
.options__title {
  margin-bottom: 1rem;
  font-size: 1.75rem;
  font-weight: 700;
}
.options__list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.option {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--card);
}
.option__main {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}
.option__name {
  font-weight: 600;
}
.option__text {
  font-size: 0.875rem;
}
.option__note {
  margin-top: 0.375rem;
  font-size: 0.6875rem;
  font-style: italic;
  line-height: 1.4;
  opacity: 0.8;
}
.option__tag {
  flex-shrink: 0;
}
.coaching__cta {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.875rem;
  margin-top: 3.5rem;
  text-align: center;
}
.coaching__cta-text {
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 700;
}
</style>
