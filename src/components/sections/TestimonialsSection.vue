<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import SectionHeading from '../SectionHeading.vue'
import { site } from '../../config/site'
import { testimonials } from '../../data/testimonials'
import { useSwipeTrack } from '../../composables/useSwipeTrack'

// Keep the section short: only the most recent reviews, the full list lives on
// Google (buttons below). Entries without `published` go last; the sort is stable.
const MAX_TESTIMONIALS = 3
const visible = testimonials
  .filter((t) => !t.draft)
  .sort((a, b) => (b.published || '').localeCompare(a.published || ''))
  .slice(0, MAX_TESTIMONIALS)

// Every review is clamped in the card (fewer lines on mobile, see CSS); the
// "Lire la suite" button shows only when the clamp actually hides text, which
// depends on the card width, so it is measured rather than guessed from length.
const quoteEls = ref([])
const clamped = ref([])
function measureQuotes() {
  clamped.value = quoteEls.value.map((el) => !!el && el.scrollHeight > el.clientHeight + 1)
}

// Below 1024px the cards form a horizontal swipe strip; the dots track and
// drive the card in view.
const { track, active, onScroll: onTrackScroll, goTo } = useSwipeTrack(() => visible.length)

let resizeObserver
onMounted(() => {
  measureQuotes()
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(measureQuotes)
    quoteEls.value.forEach((el) => el && resizeObserver.observe(el))
  }
  // Web fonts change line breaks once loaded
  document.fonts?.ready.then(measureQuotes)
})
onBeforeUnmount(() => resizeObserver?.disconnect())

// Display label derived from the card position: Avis 01, Avis 02...
const reviewLabel = (i) => `Avis ${String(i + 1).padStart(2, '0')}`
// Second footer chip: follow-up duration, else offer, else review date
const detail = (t) => t.duree || t.offre || t.date

const dialog = ref(null)
const opened = ref(null)
const openedLabel = ref('')
let opener = null
function openReview(t, i, event) {
  opener = event.currentTarget
  opened.value = t
  openedLabel.value = reviewLabel(i)
  dialog.value?.showModal()
}
function closeReview() {
  dialog.value?.close()
}
function onDialogClose() {
  opened.value = null
  opener?.focus()
}
// A click on the backdrop targets the dialog element itself
function onDialogClick(event) {
  if (event.target === dialog.value) closeReview()
}
</script>

<template>
  <section id="temoignages" class="fouilles bg-forest-gradient">
    <div class="container fouilles__inner">
      <SectionHeading v-reveal kicker="III · Témoignages">
        <template #title>Leur aventure. <span class="text-primary">Leurs mots.</span></template>
        Parce que leur ressenti compte autant que leur progression, découvre les expériences de
        celles et ceux qui ont rejoint l'aventure DinoTeam.
      </SectionHeading>

      <div
        ref="track"
        class="cards"
        role="region"
        aria-label="Avis clients, faire défiler horizontalement"
        tabindex="0"
        @scroll.passive="onTrackScroll"
      >
        <figure v-for="(t, i) in visible" :key="t.num" v-reveal="i * 140" class="tcard">
          <!-- Before / after pair, only when both photos are provided -->
          <div v-if="t.photoBefore && t.photoAfter" class="tcard__photos">
            <img :src="t.photoBefore" alt="Avant le coaching" loading="lazy" />
            <img :src="t.photoAfter" alt="Après le coaching" loading="lazy" />
          </div>

          <div class="tcard__body">
            <div class="tcard__meta">
              <span class="label-mono tcard__num">{{ reviewLabel(i) }}</span>
              <span
                v-if="t.rating"
                class="stars"
                role="img"
                :aria-label="`Note : ${t.rating} sur 5`"
              >
                <svg
              v-for="n in 5"
              :key="n"
              class="stars__icon"
              :class="{ 'stars__icon--on': n <= t.rating }"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" />
            </svg>
              </span>
            </div>

            <svg class="tcard__glyph" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z" />
            </svg>

            <blockquote class="tcard__quote">
              <p :ref="(el) => (quoteEls[i] = el)">{{ t.citation }}</p>
            </blockquote>
            <button
              v-if="clamped[i]"
              type="button"
              class="tcard__more"
              aria-haspopup="dialog"
              @click="openReview(t, i, $event)"
            >
              Lire la suite
            </button>

            <div
              v-if="t.avant && t.apres"
              class="tcard__strates"
              :aria-label="`Passé de ${t.avant} à ${t.apres}`"
            >
              <span class="strate strate--avant">{{ t.avant }}</span>
              <span class="tcard__arrow" aria-hidden="true">→</span>
              <span class="strate strate--apres">{{ t.apres }}</span>
            </div>

            <figcaption class="tcard__foot">
              <span class="chip label-mono">{{ t.nom }}</span>
              <template v-if="detail(t)">
                <span class="tcard__dot" aria-hidden="true">·</span>
                <span class="chip label-mono">{{ detail(t) }}</span>
              </template>
              <span v-if="t.source === 'google'" class="tcard__source label-mono">Avis Google</span>
            </figcaption>
          </div>
        </figure>
      </div>

      <div v-if="visible.length > 1" class="swipe-dots">
        <button
          v-for="(t, i) in visible"
          :key="t.num"
          type="button"
          class="swipe-dots__dot"
          :class="{ 'swipe-dots__dot--on': active === i }"
          :aria-label="`Afficher ${reviewLabel(i)}`"
          :aria-current="active === i ? 'true' : undefined"
          @click="goTo(i)"
        ></button>
      </div>

      <div
        v-if="site.googleRating || site.googleReviewsUrl || site.googleWriteReviewUrl"
        class="google"
      >
        <p v-if="site.googleRating" class="google__score">
          <span class="google__note">{{ site.googleRating }}/5</span>
          <span class="stars" aria-hidden="true">
            <svg
              v-for="n in 5"
              :key="n"
              class="stars__icon"
              :class="{ 'stars__icon--on': n <= Math.round(Number(site.googleRating)) }"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" />
            </svg>
          </span>
          <span class="label-mono google__count">
            <template v-if="site.googleReviewCount">{{ site.googleReviewCount }} avis </template
            >sur Google
          </span>
        </p>
        <div class="google__actions">
          <a
            v-if="site.googleReviewsUrl"
            :href="site.googleReviewsUrl"
            target="_blank"
            rel="noopener"
            class="btn btn--trail"
            >Voir tous les avis Google</a
          >
          <a
            v-if="site.googleWriteReviewUrl"
            :href="site.googleWriteReviewUrl"
            target="_blank"
            rel="noopener"
            class="btn btn--trail"
            >Laisser un avis</a
          >
        </div>
      </div>
    </div>

    <dialog
      ref="dialog"
      class="review"
      aria-labelledby="review-title"
      @close="onDialogClose"
      @click="onDialogClick"
    >
      <div v-if="opened" class="review__panel">
        <div class="review__head">
          <p id="review-title" class="review__meta label-mono">
            <span class="tcard__num">{{ openedLabel }}</span>
            <span v-if="opened.source === 'google'" class="tcard__source">
              Avis Google<template v-if="opened.date"> · {{ opened.date }}</template>
            </span>
          </p>
          <button type="button" class="review__close" aria-label="Fermer" @click="closeReview">
            ✕
          </button>
        </div>
        <span
          v-if="opened.rating"
          class="stars"
          role="img"
          :aria-label="`Note : ${opened.rating} sur 5`"
        >
          <svg
              v-for="n in 5"
              :key="n"
              class="stars__icon"
              :class="{ 'stars__icon--on': n <= opened.rating }"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" />
            </svg>
        </span>
        <blockquote class="review__quote">
          <p>{{ opened.citation }}</p>
        </blockquote>
        <p class="review__who">
          <span class="chip label-mono">{{ opened.nom }}</span>
          <template v-if="detail(opened)">
            <span class="tcard__dot" aria-hidden="true">·</span>
            <span class="chip label-mono">{{ detail(opened) }}</span>
          </template>
        </p>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
.fouilles {
  position: relative;
  padding: 6rem 0;
  overflow: hidden;
  scroll-margin-top: 4rem;
}
.fouilles__inner {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
}
/* Mobile / tablet: horizontal swipe strip with the next card peeking in, so the
   section stays one card tall. Bleeds to the screen edges (container padding). */
.cards {
  display: flex;
  gap: 1rem;
  margin-inline: -1.5rem;
  padding: 0.5rem 1.5rem;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 1.5rem;
  scrollbar-width: none;
}
.cards::-webkit-scrollbar {
  display: none;
}
.cards:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: -2px;
}
.cards > .tcard {
  flex: 0 0 min(85%, 24rem);
  scroll-snap-align: start;
}
.swipe-dots {
  /* Pulled closer to the cards than the section's 2.5rem gap */
  margin-top: -1.75rem;
}
@media (min-width: 768px) {
  .cards {
    margin-inline: -2rem;
    padding-inline: 2rem;
    scroll-padding-inline: 2rem;
  }
}
@media (min-width: 1024px) {
  .cards {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    margin-inline: 0;
    padding: 0;
    overflow: visible;
  }
  .swipe-dots {
    display: none;
  }
}
.tcard {
  display: flex;
  flex-direction: column;
  margin: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--card);
  overflow: hidden;
}

/* Before / after photo pair */
.tcard__photos {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-bottom: 1px solid var(--border);
}
.tcard__photos > :nth-child(2) {
  border-left: 1px dashed var(--border);
}
.tcard__photos img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
}
.tcard__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1rem;
  padding: 1.5rem;
}
.tcard__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}
.tcard__num {
  color: var(--muted-foreground);
}
.tcard__source {
  font-size: 0.7rem;
  color: var(--muted-foreground);
}
.stars {
  display: inline-flex;
  gap: 0.125rem;
}
.stars__icon {
  width: 1rem;
  height: 1rem;
  fill: color-mix(in oklab, var(--primary) 25%, transparent);
}
.stars__icon--on {
  fill: var(--primary);
}
.tcard__glyph {
  width: 1.75rem;
  height: 1.75rem;
  fill: color-mix(in oklab, var(--foreground) 55%, transparent);
}

.tcard__strates {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.625rem;
  padding: 0.875rem 0;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}
.strate {
  padding: 0.375rem 0.625rem;
  border-radius: var(--radius);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}
.strate--avant {
  background: var(--color-muted);
  color: var(--foreground);
}
.strate--apres {
  background: var(--primary);
  color: var(--primary-foreground);
}
.tcard__arrow {
  color: var(--muted-foreground);
}
.tcard__quote {
  margin: 0;
  font-size: 0.9375rem;
}
.tcard__quote p {
  white-space: pre-line;
}
.tcard__quote p {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
  line-clamp: 4;
  overflow: hidden;
}
@media (min-width: 1024px) {
  .tcard__quote p {
    -webkit-line-clamp: 5;
    line-clamp: 5;
  }
}
.tcard__more {
  align-self: flex-start;
  margin-top: -0.5rem;
  padding: 0.25rem 0;
  background: none;
  border: 0;
  border-bottom: 1px solid currentColor;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--primary);
  cursor: pointer;
}
.tcard__more:hover {
  color: var(--foreground);
}
.tcard__foot,
.review__who {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
}
.tcard__foot {
  margin-top: auto;
  padding-top: 0.5rem;
}
.chip {
  padding: 0.3rem 0.6rem;
  border: 1px dashed color-mix(in oklab, var(--primary) 50%, transparent);
  border-radius: 2px;
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--primary);
}
.tcard__dot {
  color: var(--muted-foreground);
}

/* Full review dialog */
.review {
  width: min(40rem, calc(100% - 2rem));
  max-height: calc(100svh - 4rem);
  padding: 0;
  border: 1px solid color-mix(in oklab, var(--primary) 30%, transparent);
  border-radius: var(--radius);
  background: var(--card);
  color: var(--foreground);
  box-shadow: var(--shadow-card);
  overflow: auto;
}
.review::backdrop {
  background: oklch(0.1 0.01 155 / 0.8);
  backdrop-filter: blur(4px);
}
.review__panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.5rem;
}
.review__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}
.review__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  margin: 0;
}
.review__close {
  flex: none;
  width: 2.25rem;
  height: 2.25rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: none;
  color: var(--foreground);
  cursor: pointer;
}
.review__close:hover {
  border-color: var(--primary);
  color: var(--primary);
}
.review__quote {
  margin: 0;
  font-size: 1rem;
  line-height: 1.65;
}
.review__quote p {
  margin: 0;
  white-space: pre-line;
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .tcard {
    transition: translate 0.3s;
  }
  .tcard:hover {
    translate: 0 -4px;
  }
}

/* Google rating summary + links (filled by hand in src/config/site.js) */
.google {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 1rem 2rem;
  padding: 1.5rem 2rem;
  border: 1px dashed color-mix(in oklab, var(--primary) 50%, transparent);
  border-radius: var(--radius);
  background: repeating-linear-gradient(
    45deg,
    var(--card) 0 14px,
    color-mix(in oklab, var(--card) 94%, white) 14px 28px
  );
}
.google__score {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.375rem 0.75rem;
  margin: 0;
}
.google__note {
  font-family: var(--font-display);
  font-size: 2.5rem;
  font-weight: 800;
  line-height: 1;
}
.google__count {
  color: var(--muted-foreground);
}
.google__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}
</style>
