<script setup>
import { ref } from "vue";
import SceneSection from "../SceneSection.vue";
import BookingLink from "../BookingLink.vue";

import { site } from "../../config/site";
import coachRugby from "../../assets/coach/enzo-rugby.webp";
import coachPortrait from "../../assets/coach/enzo-portrait-talk.webp";
import coachStanding from "../../assets/coach/enzo-standing.webp";
import { useSlideshow } from "../../composables/useSlideshow";
import { useSectionNav } from "../../composables/useSectionNav";
import { forestRails } from "../../assets/scenes";

const firstName = site.coachFirstName;
const fullName = [site.coachFirstName, site.coachLastName]
  .filter(Boolean)
  .join(" ");

// Hero slideshow: add a photo by adding one line here.
// `position` is the object-position that keeps the coach above the info card.
const slides = [
  {
    src: coachRugby,
    alt: `${firstName}, coach sportif DinoTeam, en pleine course pendant un match de rugby`,
    width: 1514,
    height: 852,
    position: "66% 50%",
  },
  {
    src: coachPortrait,
    alt: `${firstName}, coach sportif DinoTeam, souriant face caméra`,
    width: 1107,
    height: 1421,
    position: "50% 30%",
  },
  {
    src: coachStanding,
    alt: `${firstName}, coach sportif DinoTeam, debout bras croisés`,
    width: 946,
    height: 1182,
    position: "50% 20%",
  },
];
const { active, goTo, pause, resume } = useSlideshow(slides.length, {
  interval: 3000,
});

// Credential pills; `icon` selects the inline SVG (cap | percent | pin)
const creds = [
  { term: "Diplôme", value: "Licence STAPS – EM", icon: "cap" },
  { term: "Crédit d'impôt", value: "50 % à domicile", icon: "percent" },
  { term: "Secteur", value: "77, 92, 94", icon: "pin" },
];
const subnav = [
  { href: "#top", label: "Présentation" },
  { href: "#fiches", label: "Accompagnement" },
  { href: "#temoignages", label: "Témoignages" },
];
// The subnav docks under the header once scrolled past, and highlights the
// section being read, so any part of the landing stays one click away.
const subnavEl = ref(null);
const subnavAnchor = ref(null);
const { docked, active: activeSection } = useSectionNav({
  anchor: subnavAnchor,
  nav: subnavEl,
  ids: subnav.map((s) => s.href.slice(1)),
});
// Goal badges; `icon` selects the inline SVG (dumbbell | heart | jaw)
const goals = [
  { key: "muscu", label: "Musculation", icon: "dumbbell" },
  { key: "sante", label: "Sport et santé", icon: "heart" },
  { key: "autres", label: "Et bien d'autres", icon: "jaw" },
];
</script>

<template>
  <SceneSection
    id="top"
    parallax
    :image="forestRails"
    alt="Rails envahis par la jungle"
    class="hero"
  >
    <div class="container hero__grid">
      <div class="hero__copy">
        <div class="hero-in hero__intro" style="--i: 0">
          <p class="label-caps text-primary">
            00 — Coaching sportif · Entrée dans l'univers DinoTeam
          </p>
        </div>
        <h1 class="hero-in display-title hero__title" style="--i: 1">
          <span>Chaque</span>
          <span class="title-outline">évolution</span>
          <span>est <span class="title-accent">unique</span></span>
        </h1>
        <p class="hero-in hero__text" style="--i: 2">
          Bienvenue dans l'univers DinoTeam. Je suis {{ fullName }}, fondateur
          de la marque et coach sportif diplômé. J'ai la conviction que chacun
          peut progresser, peu importe qui il est et d'où il part ! Mon rôle est
          de t'accompagner vers tes objectifs, quels qu'ils soient, mais surtout
          que tu y prennes du plaisir !
        </p>
        <svg
          class="hero-in lifeline"
          style="--i: 3"
          viewBox="0 0 320 40"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <!-- Dim base trace that "breathes", plus a bright pulse sweeping along it
               like a heart-rate monitor. -->
          <path
            class="lifeline__path"
            pathLength="1"
            d="M0 20H80L88 20L94 6L101 34L107 20H140L146 20L152 4L160 36L166 20H320"
          />
          <path
            class="lifeline__pulse"
            pathLength="1"
            d="M0 20H80L88 20L94 6L101 34L107 20H140L146 20L152 4L160 36L166 20H320"
          />
        </svg>
        <ul class="hero-in goals" style="--i: 4" aria-label="Objectifs">
          <li v-for="g in goals" :key="g.key" class="glass goal hover-lift label-caps">
            <svg
              class="goal__icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <template v-if="g.icon === 'dumbbell'">
                <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
              </template>
              <template v-else-if="g.icon === 'heart'">
                <!-- Heart with a pulse line -->
                <path
                  d="M12 20s-7.5-4.6-9-9.3C2 7.6 4 4.5 7.2 4.5c2 0 3.5 1.1 4.8 2.8 1.3-1.7 2.8-2.8 4.8-2.8C20 4.5 22 7.6 21 10.7 19.5 15.4 12 20 12 20z"
                />
                <path d="M3.5 12h4l1.5-2.5 2 4.5 1.5-2h4" />
              </template>
              <template v-else>
                <!-- Open jaw: upper and lower arches with interleaved fangs -->
                <path d="M3 9.5C3 5.5 7 3 12 3s9 2.5 9 6.5H3z" />
                <path
                  d="M5.5 9.5 7 13l1.5-3.5M11 9.5l1 3 1-3M15.5 9.5 17 13l1.5-3.5"
                />
                <path d="M3 14.5C3 18.5 7 21 12 21s9-2.5 9-6.5H3z" />
                <path d="M8.5 14.5 10 11.5l1.5 3M12.5 14.5l1.5-3 1.5 3" />
              </template>
            </svg>
            {{ g.label }}
          </li>
        </ul>
        <div class="hero-in hero__cta" style="--i: 5">
          <div class="hero__actions">
            <BookingLink class="btn btn--leaf btn--xl"
              >Réserver mon bilan gratuit</BookingLink
            >
          </div>
          <p class="label-caps text-muted">Sans engagement · 30 min</p>
        </div>
        <dl class="hero-in hero__creds" style="--i: 6">
          <div v-for="c in creds" :key="c.term" class="glass cred hover-lift">
            <svg
              class="cred__icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <template v-if="c.icon === 'cap'">
                <path d="M2 9.5 12 5l10 4.5-10 4.5L2 9.5z" />
                <path d="M6 11.5V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.5" />
                <path d="M22 9.5V14" />
              </template>
              <template v-else-if="c.icon === 'percent'">
                <path d="M19 5 5 19" />
                <circle cx="7" cy="7" r="2.5" />
                <circle cx="17" cy="17" r="2.5" />
              </template>
              <template v-else>
                <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
                <circle cx="12" cy="9.5" r="2.5" />
              </template>
            </svg>
            <dt class="label-caps text-primary">{{ c.term }}</dt>
            <dd>{{ c.value }}</dd>
          </div>
        </dl>
      </div>

      <figure
        class="hero__photo"
        @mouseenter="pause"
        @mouseleave="resume"
        @focusin="pause"
        @focusout="resume"
      >
        <div class="hero__frame">
          <div v-parallax="-0.03" class="hero__slides">
            <img
              v-for="(s, i) in slides"
              :key="s.src"
              :src="s.src"
              :alt="s.alt"
              class="hero__img"
              :class="{ 'is-active': i === active }"
              :style="{ objectPosition: s.position }"
              :width="s.width"
              :height="s.height"
              :fetchpriority="i === 0 ? 'high' : undefined"
              decoding="async"
              :aria-hidden="i === active ? undefined : 'true'"
            />
          </div>
          <div v-if="slides.length > 1" class="hero__dots">
            <button
              v-for="(s, i) in slides"
              :key="s.src"
              type="button"
              class="hero__dot"
              :aria-label="`Photo ${i + 1} sur ${slides.length}`"
              :aria-current="i === active ? 'true' : undefined"
              @click="goTo(i)"
            ></button>
          </div>
        </div>
        <figcaption class="specimen glass shadow-card">
          <div class="specimen__head label-caps">
            <span class="text-primary">Spécimen 001</span
            ><span class="text-muted">DT-0001</span>
          </div>
          <div>Nom : {{ fullName }}</div>
          <div>Espèce : COACH SPORTIF</div>
          <div>Habitat : Île-de-France</div>
          <div>Mission : Te faire évoluer</div>
          <div>
            Statut : <span class="text-primary">● En constante évolution</span>
          </div>
        </figcaption>
      </figure>
    </div>

    <span ref="subnavAnchor" class="subnav-anchor" aria-hidden="true"></span>
    <nav
      ref="subnavEl"
      class="subnav glass"
      :class="{ 'is-docked': docked }"
      aria-label="Sections du coaching"
    >
      <a
        v-for="(s, i) in subnav"
        :key="s.href"
        :href="s.href"
        class="label-caps"
        :aria-current="i === activeSection ? 'location' : undefined"
      >
        {{ s.label }}
      </a>
    </nav>
  </SceneSection>
</template>

<style scoped>
.hero {
  min-height: 100svh;
  /* SceneSection isolates its stacking context, which would trap the docked
     subnav under the following sections: lift the whole hero instead (it never
     overlaps them; still below the header, 50, and the overlays). */
  z-index: 45;
}
.hero__grid {
  display: grid;
  gap: clamp(2.5rem, 6vw, 5.5rem);
  align-items: center;
  min-height: 100svh;
  padding-top: clamp(7rem, 12vh, 9rem);
  padding-bottom: 6rem;
}
.hero__copy {
  width: 100%;
  max-width: 42rem;
}
.hero__intro {
  display: flex;
  align-items: center;
  gap: 0.875rem;
}
/* Title look is shared (.display-title in style.css); only the size is
   hero-specific: as big as "ÉVOLUTION" can be without leaving the column. */
.hero__copy {
  container-type: inline-size;
}
.hero__title {
  font-size: clamp(2.75rem, 15.5cqi, 6.5rem);
}
.hero__text {
  max-width: 36rem;
  margin-top: 1.25rem;
  font-size: 1rem;
  line-height: 1.75;
  /* Lighter than --muted-foreground: it sits on a photo, not a flat surface */
  color: color-mix(in oklab, var(--foreground) 85%, transparent);
  text-shadow: 0 1px 12px oklch(0.13 0.008 155 / 0.6);
}
.lifeline {
  display: block;
  width: 100%;
  max-width: 17rem;
  height: 1.75rem;
  margin-top: 1.125rem;
  overflow: visible;
}
.lifeline__path,
.lifeline__pulse {
  stroke: var(--primary);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}
/* Base trace: draws in once, then slowly breathes (dim <-> bright). */
.lifeline__path {
  filter: drop-shadow(
    0 0 4px color-mix(in oklab, var(--primary) 70%, transparent)
  );
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: lifeline-draw 1.6s 0.5s ease-out forwards,
    lifeline-breathe 2.6s 2.1s ease-in-out infinite;
}
/* Pulse: a short bright segment sweeping left to right, one beat per breath. */
.lifeline__pulse {
  stroke-width: 3;
  filter: drop-shadow(0 0 6px var(--primary))
    drop-shadow(0 0 2px var(--primary));
  stroke-dasharray: 0.18 1.2;
  stroke-dashoffset: 0.18;
  opacity: 0;
  animation: lifeline-sweep 2.6s 2.1s cubic-bezier(0.45, 0, 0.55, 1) infinite;
}
@keyframes lifeline-draw {
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes lifeline-breathe {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.35;
  }
}
@keyframes lifeline-sweep {
  0% {
    stroke-dashoffset: 0.18;
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  85% {
    opacity: 1;
  }
  100% {
    stroke-dashoffset: -1;
    opacity: 0;
  }
}
.goals {
  display: flex;
  flex-wrap: wrap;
  gap: 0.625rem;
  margin: 1.125rem 0 0;
  padding: 0;
  list-style: none;
}
.goal {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 0.875rem;
  border: 1px solid color-mix(in oklab, var(--foreground) 22%, transparent);
  border-radius: 999px;
  color: var(--foreground);
  letter-spacing: 0.06em;
  background: oklch(0.13 0.008 155 / 0.48);
}
.goal__icon {
  flex: none;
  width: 1.0625rem;
  height: 1.0625rem;
  color: var(--primary);
}
.hero__cta {
  margin-top: 1.5rem;
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem 1rem;
}
.hero__cta > p {
  margin: 0;
}
.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}
/* Credentials: rounded pills echoing the goal badges above */
.hero__creds {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 1.5rem 0 0;
}
.cred {
  display: inline-flex;
  align-items: center;
  gap: 0.4375rem;
  padding: 0.5625rem 0.875rem 0.5625rem 0.75rem;
  border: 1px solid color-mix(in oklab, var(--primary) 35%, transparent);
  border-radius: 999px;
  background: oklch(0.13 0.008 155 / 0.48);
  font-size: 0.8125rem;
}
.cred__icon {
  flex: none;
  width: 1.0625rem;
  height: 1.0625rem;
  color: var(--primary);
}
.cred dt {
  letter-spacing: 0.06em;
}
.cred dd {
  margin: 0;
}

.hero__photo {
  position: relative;
  width: 100%;
  max-width: 31rem;
  margin: 0 auto;
}
/* Entrance on page load (CSS only, no observer). `backwards` keeps the resting
   state untouched afterwards so hover transforms are never overridden. */
.hero-in {
  animation: hero-in 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) backwards;
  animation-delay: calc(0.05s + var(--i, 0) * 0.08s);
}
@keyframes hero-in {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
}
.hero__frame {
  animation: hero-frame 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) 0.1s backwards;
}
@keyframes hero-frame {
  from {
    opacity: 0;
    clip-path: inset(5% 5% 5% 5% round var(--radius));
    transform: scale(1.03);
  }
  to {
    clip-path: inset(0 round var(--radius));
  }
}
.specimen {
  animation: hero-specimen 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) 0.65s backwards;
}
@keyframes hero-specimen {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
}
/* Parallax slides: oversized inside the frame so edges never show */
.hero__slides[data-parallax] {
  transform: translateY(var(--parallax-y, 0px)) scale(1.1);
  will-change: transform;
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .specimen {
    transition: translate 0.4s cubic-bezier(0.2, 0.7, 0.2, 1),
      rotate 0.4s cubic-bezier(0.2, 0.7, 0.2, 1), border-color 0.3s ease;
  }
  .specimen:hover {
    translate: 0 -3px;
    rotate: -0.4deg;
    border-color: color-mix(in oklab, var(--primary) 55%, transparent);
  }
  .hero__actions :deep(.btn--leaf) {
    transition: background-color 0.2s, color 0.2s, border-color 0.2s,
      box-shadow 0.3s ease, translate 0.2s ease;
  }
  .hero__actions :deep(.btn--leaf:hover) {
    box-shadow: var(--shadow-glow), 0 8px 28px -6px var(--primary);
  }
  .hero__actions :deep(.btn--leaf:active) {
    translate: 0 0;
  }
}

/* Colour-grade the slideshow photos so they sit in the dark jungle decor:
   muted, green-tinted, vignetted and fading into the scene at the bottom.
   The green cast is kept light so the photos keep some of their colour.
   Both overlays sit above every slide. */
.hero__frame {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background: var(--forest-deep);
}
.hero__frame::before,
.hero__frame::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
}
/* Green cast over the grey sky and red jerseys */
.hero__frame::before {
  background: var(--forest);
  mix-blend-mode: color;
  opacity: 0.3;
}
/* Vignette + bottom fade into the background */
.hero__frame::after {
  background: radial-gradient(
      120% 90% at 50% 35%,
      transparent 45%,
      oklch(0.13 0.008 155 / 0.7) 100%
    ),
    linear-gradient(180deg, transparent 50%, oklch(0.13 0.008 155 / 0.9) 100%);
}
/* Slides are stacked and crossfaded; the wrapper carries the parallax */
.hero__slides {
  position: relative;
  aspect-ratio: 4 / 5;
}
.hero__img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* object-position is set per slide (inline) */
  filter: saturate(0.7) brightness(0.82) contrast(1.08);
  opacity: 0;
  transition: opacity 1.2s ease;
}
.hero__img.is-active {
  opacity: 1;
}
/* Slide indicator: top-right, above the grade overlays */
.hero__dots {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  z-index: 2;
  display: flex;
}
.hero__dot {
  display: grid;
  place-items: center;
  width: 1.5rem;
  height: 1.5rem;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}
.hero__dot::before {
  content: "";
  width: 0.5rem;
  height: 0.5rem;
  border: 1px solid color-mix(in oklab, var(--foreground) 70%, transparent);
  border-radius: 999px;
  background: oklch(0.13 0.008 155 / 0.48);
  transition: background-color 0.3s, border-color 0.3s;
}
.hero__dot[aria-current="true"]::before {
  border-color: var(--primary);
  background: var(--primary);
}
.hero__dot:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: -2px;
  border-radius: 999px;
}
.specimen {
  /* Sits inside the bottom of the photo with the same inset on every side, so
     its edges line up with the frame instead of sticking out of it. */
  position: absolute;
  right: 1rem;
  bottom: 1rem;
  left: 1rem;
  margin: 0;
  padding: 1rem 1.125rem;
  border: 1px solid color-mix(in oklab, var(--primary) 30%, transparent);
  border-radius: var(--radius);
  font-size: 0.8125rem;
  line-height: 1.7;
}
.specimen__head {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--border);
}

.subnav {
  display: none;
  position: absolute;
  bottom: 1.5rem;
  left: 50%;
  translate: -50% 0;
  gap: 0.25rem;
  padding: 0.25rem;
  border: 1px solid var(--border);
  border-radius: 999px;
}
.subnav a {
  padding: 0.375rem 1rem;
  border-radius: 999px;
  color: var(--muted-foreground);
  transition: background-color 0.2s, color 0.2s;
}
.subnav a:hover {
  background: var(--color-accent);
  color: var(--foreground);
}
.subnav a[aria-current] {
  color: var(--primary);
}
/* Resting bottom edge of the subnav: the scroll position where it docks is
   read from here, since the nav itself moves once docked. */
.subnav-anchor {
  position: absolute;
  bottom: 0.75rem;
  left: 0;
  width: 1px;
  height: 0;
  pointer-events: none;
}
/* Docked: follows the reader just under the fixed header (4rem), below the
   header and menu overlay (z-index 50+). Leaving the flow shifts nothing, the
   resting nav is already absolutely positioned. */
.subnav.is-docked {
  position: fixed;
  top: calc(4rem + 0.75rem);
  bottom: auto;
  background: oklch(0.13 0.008 155 / 0.82);
  box-shadow: 0 10px 30px oklch(0 0 0 / 0.35);
  animation: subnav-dock 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);
}
@keyframes subnav-dock {
  from {
    opacity: 0;
    transform: translateY(-0.5rem);
  }
}

/* Phones: tighter stack so the photo comes sooner (goal badges 2 per row) */
@media (max-width: 639px) {
  .goals {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .goal {
    padding: 0.5rem 0.625rem;
    letter-spacing: 0.04em;
  }
  /* Odd count: the last badge takes the full row */
  .goal:last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
  .hero__creds {
    margin-top: 1.25rem;
    gap: 0.5rem;
  }
  .cred {
    padding: 0.5rem 0.875rem 0.5rem 0.75rem;
    font-size: 0.8125rem;
  }
  .hero__cta {
    align-items: flex-start;
    flex-direction: column;
  }
}
@media (min-width: 768px) {
  .subnav {
    display: flex;
    bottom: 0.75rem;
  }
}
@media (min-width: 1024px) {
  .hero__grid {
    grid-template-columns: minmax(0, 1.12fr) minmax(20rem, 0.88fr);
  }
}
@media (prefers-reduced-motion: reduce) {
  .hero-in,
  .hero__frame,
  .specimen,
  .subnav.is-docked {
    animation: none;
  }
  .hero__img {
    transition: none;
  }
  .lifeline__path {
    animation: none;
    stroke-dashoffset: 0;
  }
  .lifeline__pulse {
    display: none;
  }
}
</style>
