<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { fiches, options } from "../../data/offers";
import { useSwipeTrack } from "../../composables/useSwipeTrack";
import { site } from "../../config/site";
import sessionPhoto from "../../assets/coach/enzo-session.webp";

// Footnotes shown after the options list, marked by a "*" on their option
const notes = computed(() => options.filter((o) => o.note).map((o) => o.note));

// Formulas carousel (mobile only, the CSS turns the list into a plain grid on desktop)
const { track, active, onScroll, goTo } = useSwipeTrack(() => fiches.length);

// Options: accordion on mobile, always expanded on desktop
const isDesktop = ref(true);
const openIndex = ref(-1);
let mql;
const syncDesktop = () => (isDesktop.value = mql.matches);
onMounted(() => {
  mql = window.matchMedia("(min-width: 900px)");
  syncDesktop();
  mql.addEventListener("change", syncDesktop);
});
onBeforeUnmount(() => mql?.removeEventListener("change", syncDesktop));
const toggle = (i) => (openIndex.value = openIndex.value === i ? -1 : i);
</script>

<template>
  <section id="fiches" class="coaching" aria-labelledby="coaching-title">
    <div class="container">
      <div class="coaching__head">
        <div class="coaching__headline">
          <p v-reveal class="label-caps text-primary">Accompagnement</p>
          <h2 id="coaching-title" v-lines class="coaching__title">
            <span>À chacun</span>
            <span class="title-outline">sa façon</span>
            <span class="title-accent">d'évoluer</span>
          </h2>
        </div>
        <p v-reveal="{ variant: 'up', delay: 300 }" class="coaching__lead">
          Chaque accompagnement est unique, car il est avant tout adapté à TOI !
          Tes objectifs, tes besoins, tes préférences et ton quotidien sont au
          cœur de notre démarche. Tout commence par une rencontre, un premier
          échange et un bilan personnalisé.
        </p>
      </div>

      <figure v-reveal="{ variant: 'up', delay: 200 }" class="coaching__photo">
        <img
          :src="sessionPhoto"
          :alt="`${site.coachFirstName} et une cliente en planche face à face pendant une séance en salle`"
          width="1392"
          height="778"
          loading="lazy"
          decoding="async"
        />
      </figure>

      <div class="formulas">
        <ul
          ref="track"
          class="formulas__list"
          tabindex="0"
          aria-label="Formules d'entraînement, faire défiler horizontalement"
          @scroll.passive="onScroll"
        >
          <li
            v-for="(fiche, i) in fiches"
            :id="`fiche-${fiche.num}`"
            :key="fiche.num"
            v-reveal="i * 80"
            class="formula"
            :class="{ 'formula--upcoming': fiche.upcoming }"
          >
            <div class="formula__top">
              <span class="formula__num">{{ fiche.num }}</span>
              <div class="formula__meta">
                <span class="label-caps formula__kind">{{ fiche.kind }}</span>
                <span v-if="fiche.upcoming" class="formula__badge label-caps">{{
                  fiche.banner
                }}</span>
              </div>
            </div>
            <h3 class="formula__title">
              {{ fiche.title }}
              <span v-if="fiche.nickname" class="formula__nickname">{{
                fiche.nickname
              }}</span>
            </h3>
            <p class="formula__text">{{ fiche.text }}</p>
            <span v-if="fiche.upcoming" class="sr-only"
              >Offre à venir, pas encore disponible.</span
            >
            <dl class="formula__specs">
              <div class="formula__spec">
                <dt class="formula__label label-caps">Format</dt>
                <dd>
                  {{ fiche.format }}
                  <span v-if="fiche.formatNote" class="formula__perk formula__note">{{
                    fiche.formatNote
                  }}</span>
                </dd>
              </div>
              <div class="formula__spec">
                <dt class="formula__label label-caps">
                  {{ fiche.zoneLabel || "Zone" }}
                </dt>
                <dd>
                  <ul v-if="Array.isArray(fiche.zone)" class="formula__zones">
                    <li v-for="z in fiche.zone" :key="z.code">
                      <span class="formula__zone-code">{{ z.code }}</span>
                      <span class="formula__zone-name">{{ z.name }}</span>
                    </li>
                  </ul>
                  <template v-else>{{ fiche.zone }}</template>
                </dd>
              </div>
              <div class="formula__spec formula__price">
                <dt class="formula__label label-caps">Tarif</dt>
                <dd>
                  <span :class="{ formula__none: !fiche.price }">{{
                    fiche.price || "—"
                  }}</span>
                  <span v-if="fiche.perk" class="formula__perk">{{
                    fiche.perk
                  }}</span>
                </dd>
              </div>
            </dl>
          </li>
        </ul>
        <div class="formulas__dots" role="group" aria-label="Choisir une formule">
          <button
            v-for="(fiche, i) in fiches"
            :key="fiche.num"
            type="button"
            class="formulas__dot"
            :class="{ 'is-active': active === i }"
            :aria-label="`Formule ${fiche.num}`"
            :aria-current="active === i ? 'true' : undefined"
            @click="goTo(i)"
          ></button>
          <span class="label-caps text-muted formulas__count" aria-hidden="true"
            >{{ fiches[active]?.num }} / {{ String(fiches.length).padStart(2, "0") }}</span
          >
        </div>
      </div>

      <div class="more">
        <h2 v-reveal class="more__title">
          Au-delà de <em>l'entraînement</em>
        </h2>
        <ul v-reveal-stagger="{ step: 110, start: 150 }" class="more__list">
          <li v-for="(o, i) in options" :key="o.title" class="more__item">
            <component
              :is="isDesktop ? 'div' : 'button'"
              class="more__term"
              :type="isDesktop ? undefined : 'button'"
              :aria-expanded="isDesktop ? undefined : openIndex === i"
              :aria-controls="isDesktop ? undefined : `more-text-${i}`"
              @click="isDesktop ? null : toggle(i)"
            >
              <span class="more__name"
                >{{ o.title }}<sup v-if="o.note" class="text-primary">*</sup></span
              >
              <span class="more__leader" aria-hidden="true"></span>
              <span class="label-caps text-primary more__tag">{{ o.tag }}</span>
              <span class="more__chevron" aria-hidden="true"></span>
            </component>
            <p
              v-show="isDesktop || openIndex === i"
              :id="`more-text-${i}`"
              class="more__text"
            >
              {{ o.text }}
            </p>
          </li>
        </ul>
        <p v-for="note in notes" :key="note" class="more__note">
          <span class="text-primary">*</span> {{ note }}
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.coaching {
  position: relative;
  overflow-x: clip;
  padding: 4.5rem 0;
  background: var(--background);
  scroll-margin-top: 4rem;
}
/* Tablet and up: the hero subnav docks under the header, keep the title clear of it */
@media (min-width: 768px) {
  .coaching {
    scroll-margin-top: 7rem;
  }
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.more__title {
  font-weight: 900;
}
.more__title em {
  font-style: normal;
  color: var(--primary);
}

/* Header: kicker, two-tier title (small serif italic over large light sans),
   then the lead right under it */
.coaching__head {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}
.coaching__headline {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.coaching__title {
  display: flex;
  flex-direction: column;
  /* Bold-landing look: white / outlined / green lines at one size,
     as large as the longest line allows in its column */
  font-size: clamp(2.25rem, 15cqi, 5.5rem);
  /* Room between "façon" (cedilla) and "d'évoluer" (accent) */
  row-gap: 0.14em;
  line-height: 0.95;
  letter-spacing: -0.02em;
}
.coaching__lead {
  max-width: 36rem;
  font-size: 1.125rem;
  line-height: 1.65;
  color: color-mix(in oklab, var(--foreground) 85%, var(--background));
}

/* Session photo: framed banner between the head and the formulas on small
   screens, graded like the hero photo (muted, green cast, vignette). From
   1024px it bleeds off the right edge behind the head (see below). */
.coaching__photo {
  position: relative;
  margin: 3rem 0 0;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--forest-deep);
}
.coaching__photo::before,
.coaching__photo::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.coaching__photo::before {
  background: var(--forest);
  mix-blend-mode: color;
  opacity: 0.3;
}
.coaching__photo::after {
  background: radial-gradient(
    120% 100% at 50% 50%,
    transparent 50%,
    oklch(0.13 0.008 155 / 0.6) 100%
  );
}
.coaching__photo img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 3 / 2;
  object-fit: cover;
  /* Keep both faces in the band when it gets wider */
  object-position: 50% 30%;
  filter: saturate(0.8) brightness(0.9) contrast(1.06);
}

/* Formulas: open columns on desktop, swipe carousel on mobile */
.formulas {
  margin-top: 3.5rem;
}
.formulas__list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
}
.formulas__dots {
  display: none;
}
.formula {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 0 2.5rem;
  border-left: 1px solid var(--border);
  scroll-margin-top: 100px;
}
.formula:first-child {
  padding-left: 0;
  border-left: 0;
}
.formula:last-child {
  padding-right: 0;
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .formula__num {
    transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  .formula:hover .formula__num {
    transform: translateX(6px);
  }
}
.formula__top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
}
.formula__num {
  font-family: var(--font-display);
  font-size: 2.5rem;
  line-height: 1;
  color: var(--primary);
}
.formula__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.75rem;
}
.formula__kind {
  color: var(--muted-foreground);
}
.formula__badge {
  padding: 0.25rem 0.5rem;
  background: var(--primary);
  color: var(--primary-foreground);
}
.formula__title {
  font-family: var(--font-title);
  font-size: 1.25rem;
  line-height: 1.1;
  font-weight: 900;
  letter-spacing: -0.01em;
  text-transform: uppercase;
}
.formula__nickname {
  color: var(--muted-foreground);
}
.formula__text {
  font-size: 1rem;
  line-height: 1.6;
  color: var(--muted-foreground);
}
.formula__specs {
  display: flex;
  flex-direction: column;
  margin: auto 0 0;
  padding-top: 0.5rem;
}
.formula__spec {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.75rem 0;
  border-top: 1px solid var(--border);
  font-size: 1rem;
}
.formula__spec dd {
  margin: 0;
}
/* Desktop columns: each column spans 6 shared rows (top, title, text, format,
   zone, price) through subgrid, so the spec rows line up across columns. */
@media (min-width: 900px) {
  .coaching__photo img {
    aspect-ratio: 2 / 1;
  }
  .formulas__list {
    row-gap: 0;
  }
  .formula {
    display: grid;
    grid-row: span 6;
    grid-template-rows: subgrid;
    gap: 0;
  }
  .formula__title {
    margin-top: 1rem;
  }
  .formula__text {
    margin-top: 1rem;
    padding-bottom: 1.5rem;
  }
  .formula__specs {
    display: contents;
  }
}
/* Desktop intro: the photo is pinned to the section's top-right corner and
   fades into the background towards the left and the bottom, so the head
   (narrow column, title over lead) reads on top of it. The head is at least
   as tall as the photo so the formulas always start below it. */
@media (min-width: 1024px) {
  .coaching {
    --intro-h: clamp(34rem, 43vw, 42rem);
  }
  .coaching__head {
    position: relative;
    z-index: 1;
    max-width: 33rem;
    min-height: calc(var(--intro-h) - 4.5rem);
    padding-top: 2.5rem;
    gap: 1.5rem;
  }
  .coaching__title {
    font-size: clamp(2.25rem, 13cqi, 4.25rem);
  }
  .coaching__photo {
    position: absolute;
    top: 0;
    right: 0;
    width: 53%;
    height: var(--intro-h);
    margin: 0;
    border: 0;
    border-radius: 0;
    background: none;
  }
  .coaching__photo::after {
    background:
      linear-gradient(
        90deg,
        var(--background) 0%,
        color-mix(in oklab, var(--background) 60%, transparent) 18%,
        transparent 45%
      ),
      linear-gradient(0deg, var(--background) 0%, transparent 30%);
  }
  .coaching__photo img {
    height: 100%;
    aspect-ratio: auto;
    /* Coach (left of the frame) first: the client may crop at the right edge */
    object-position: 12% 25%;
  }
  .formulas {
    margin-top: 2.5rem;
  }
}
.formula__label {
  color: var(--muted-foreground);
}
.formula__price dd {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.formula__perk {
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--primary);
}
.formula__note {
  display: block;
  margin-top: 0.25rem;
}
.formula__zones {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.formula__zone-code {
  margin-right: 0.5rem;
  font-family: var(--font-display);
  color: var(--primary);
}
.formula__zone-name {
  font-size: 0.9375rem;
  color: var(--muted-foreground);
}
.formula__none {
  color: var(--muted-foreground);
}
/* Not available yet: dimmer, no filter or banner */
.formula--upcoming .formula__num {
  color: color-mix(in oklab, var(--primary) 45%, var(--background));
}
.formula--upcoming .formula__title,
.formula--upcoming .formula__spec {
  color: color-mix(in oklab, var(--foreground) 80%, var(--background));
}
.formula--upcoming .formula__nickname,
.formula--upcoming .formula__text,
.formula--upcoming .formula__kind {
  color: color-mix(in oklab, var(--muted-foreground) 90%, var(--background));
}
/* Row targeted by its anchor (#fiche-01…) */
.formula:target {
  animation: formula-flash 1.6s ease-out;
}
@keyframes formula-flash {
  0%,
  30% {
    background: color-mix(in oklab, var(--primary) 14%, transparent);
    box-shadow: 0 0 0 3px color-mix(in oklab, var(--primary) 14%, transparent);
  }
  100% {
    background: transparent;
    box-shadow: 0 0 0 3px transparent;
  }
}
@media (prefers-reduced-motion: reduce) {
  .formula:target {
    animation: none;
    background: color-mix(in oklab, var(--primary) 10%, transparent);
  }
}

/* Beyond training */
.more {
  margin-top: 5rem;
}
.more__title {
  font-size: 2.25rem;
  line-height: 1.05;
  letter-spacing: -0.02em;
  text-align: center;
}
.more__list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 4rem;
  margin: 2.5rem 0 0;
  padding: 0;
  list-style: none;
}
.more__item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1.5rem 0;
  border-top: 1px solid var(--border);
}
.more__term {
  display: flex;
  align-items: baseline;
  gap: 1rem;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
}
.more__chevron {
  display: none;
}
.more__name {
  font-size: 1.25rem;
  font-weight: 600;
  min-width: 0;
}
.more__name sup {
  font-size: 0.875rem;
}
.more__leader {
  flex: 1 1 0;
  min-width: 0;
  border-bottom: 1px dotted var(--border);
  transform: translateY(-0.3rem);
}
.more__tag {
  flex-shrink: 0;
  font-size: 0.8125rem;
}
.more__text {
  margin: 0;
  font-size: 1rem;
  line-height: 1.6;
  color: var(--muted-foreground);
}
.more__note {
  margin: 0;
  padding-top: 1.25rem;
  border-top: 1px solid var(--border);
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--muted-foreground);
}

@media (max-width: 899px) {
  .coaching {
    padding: 3.5rem 0;
  }
  .coaching__head {
    gap: 1.75rem;
  }
  .more__title {
    font-size: 1.75rem;
  }
  .formulas {
    margin-top: 2.5rem;
  }
  .formulas__list {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    overscroll-behavior-x: contain;
  }
  .formulas__list::-webkit-scrollbar {
    display: none;
  }
  .formula,
  .formula:first-child,
  .formula:last-child {
    flex: 0 0 85%;
    padding: 0 1.5rem;
    scroll-snap-align: start;
  }
  .formula:first-child {
    padding-left: 0;
    border-left: 0;
  }
  .formulas__dots {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    margin-top: 1.5rem;
  }
  .formulas__dot {
    width: 0.5rem;
    height: 0.5rem;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: var(--border);
    cursor: pointer;
  }
  .formulas__dot.is-active {
    background: var(--primary);
  }
  .formulas__count {
    margin-left: 0.75rem;
  }
  .more {
    margin-top: 3.5rem;
  }
  .more__list {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 1.5rem;
  }
  .more__item {
    gap: 0;
    padding: 0;
  }
  .more__term {
    align-items: center;
    width: 100%;
    padding: 1rem 0;
    cursor: pointer;
  }
  .more__chevron {
    display: block;
    flex-shrink: 0;
    width: 0.5rem;
    height: 0.5rem;
    margin-left: 0.25rem;
    border-right: 1.5px solid var(--primary);
    border-bottom: 1.5px solid var(--primary);
    transform: rotate(45deg) translateY(-2px);
    transition: transform 0.25s ease;
  }
  .more__term[aria-expanded="true"] .more__chevron {
    transform: rotate(-135deg);
  }
  .more__text {
    padding-bottom: 1rem;
  }
  /* Accordion row: name over price on the left, chevron centred on the right */
  .more__term {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 1rem;
    row-gap: 0.375rem;
  }
  .more__leader {
    display: none;
  }
  .more__name {
    grid-column: 1;
  }
  .more__tag {
    grid-column: 1;
  }
  .more__chevron {
    grid-column: 2;
    grid-row: 1 / span 2;
    align-self: center;
    margin-right: 0.25rem;
  }
}
@media (max-width: 480px) {
  .more__name {
    font-size: 1.125rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .more__chevron {
    transition: none;
  }
}
</style>
