<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { site } from "../../config/site";
import { useSwipeTrack } from "../../composables/useSwipeTrack";
import { testimonials } from "../../data/testimonials";

// Layout: the three most recent reviews side by side, equal weight. The full
// list lives on Google (links in the header). Entries without `published` go
// last; the sort is stable.
const REVIEW_COUNT = 3;

const reviews = testimonials
  .filter((t) => !t.draft)
  .sort((a, b) => (b.published || "").localeCompare(a.published || ""))
  .slice(0, REVIEW_COUNT);

// Below 1024px the columns become a swipe carousel with dot navigation
const { track, active, onScroll, goTo } = useSwipeTrack(() => reviews.length);

// Reviews are clamped; the "Lire la suite" button shows only when the
// clamp actually hides text, which depends on the column width, so it is measured.
const quoteEls = ref([]);
const clamped = ref([]);
function measureQuotes() {
  clamped.value = quoteEls.value.map(
    (el) => !!el && el.scrollHeight > el.clientHeight + 1
  );
}

let resizeObserver;
onMounted(() => {
  measureQuotes();
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(measureQuotes);
    quoteEls.value.forEach((el) => el && resizeObserver.observe(el));
  }
  // Web fonts change line breaks once loaded
  document.fonts?.ready.then(measureQuotes);
});
onBeforeUnmount(() => resizeObserver?.disconnect());

// Footer line under a review: author, then "date · Avis Google" (or the offer)
const meta = (t) => {
  const parts = [t.duree || t.offre || t.date];
  if (t.source === "google") parts.push("Avis Google");
  return parts.filter(Boolean).join(" · ");
};

const rating = Number(site.googleRating) || 0;
// Count-up only when the configured rating is a real number (else static text)
const ratingText = String(site.googleRating ?? "").trim().replace(",", ".");
const countOpts =
  ratingText !== "" && Number.isFinite(Number(ratingText))
    ? {
        to: Number(ratingText),
        decimals: (ratingText.split(".")[1] || "").length,
        suffix: "/5",
      }
    : {};

const dialog = ref(null);
const opened = ref(null);
let opener = null;
function openReview(t, event) {
  opener = event.currentTarget;
  opened.value = t;
  dialog.value?.showModal();
}
function closeReview() {
  dialog.value?.close();
}
function onDialogClose() {
  opened.value = null;
  opener?.focus();
}
// A click on the backdrop targets the dialog element itself
function onDialogClick(event) {
  if (event.target === dialog.value) closeReview();
}
</script>

<template>
  <section id="temoignages" class="fouilles bg-forest-gradient" aria-labelledby="temoignages-title">
    <div class="container fouilles__inner">
      <div class="head">
        <div class="headline">
          <p v-reveal class="label-caps text-primary">Témoignages</p>
          <h2 id="temoignages-title" v-lines class="title">
            <span class="title__lead">Leur aventure.</span>
            <span class="title__main title-accent">Leurs mots.</span>
          </h2>
          <p v-reveal="{ variant: 'up', delay: 300 }" class="headline__text">
            Parce que leur ressenti compte autant que leur progression, découvre
            les expériences de celles et ceux qui ont rejoint l'aventure
            DinoTeam.
          </p>
        </div>

        <div
          v-if="
            site.googleRating ||
            site.googleReviewsUrl ||
            site.googleWriteReviewUrl
          "
          v-reveal="400"
          class="google"
        >
          <p v-if="site.googleRating" class="google__score">
            <span v-count-up="countOpts" class="google__note">{{ site.googleRating }}/5</span>
            <span
              class="stars"
              role="img"
              :aria-label="`${rating} étoiles sur 5`"
            >
              <svg
                v-for="n in 5"
                :key="n"
                class="stars__icon"
                :class="{ 'stars__icon--on': n <= Math.round(rating) }"
                :style="{ '--i': n - 1 }"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"
                />
              </svg>
            </span>
          </p>
          <p v-if="site.googleReviewCount" class="label-caps google__count">
            {{ site.googleReviewCount }} avis sur Google
          </p>
          <div class="google__links">
            <a
              v-if="site.googleReviewsUrl"
              :href="site.googleReviewsUrl"
              target="_blank"
              rel="noopener"
              >Voir tous les avis Google</a
            >
            <a
              v-if="site.googleWriteReviewUrl"
              :href="site.googleWriteReviewUrl"
              target="_blank"
              rel="noopener"
              >Laisser un avis</a
            >
          </div>
        </div>
      </div>

      <div v-if="reviews.length" class="carousel">
      <div
        ref="track"
        v-reveal-stagger="{ step: 160 }"
        class="columns"
        tabindex="0"
        aria-label="Avis clients"
        @scroll.passive="onScroll"
      >
        <figure v-for="(t, i) in reviews" :key="t.num" class="review-col">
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
              <path
                d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"
              />
            </svg>
          </span>
          <blockquote class="review-col__quote">
            <p :ref="(el) => (quoteEls[i] = el)">« {{ t.citation }} »</p>
          </blockquote>
          <button
            v-if="clamped[i]"
            type="button"
            class="more"
            aria-haspopup="dialog"
            @click="openReview(t, $event)"
          >
            Lire la suite
          </button>
          <figcaption class="who who--rule">
            <span class="who__name">{{ t.nom }}</span>
            <span class="label-caps who__meta">{{ meta(t) }}</span>
          </figcaption>
        </figure>
      </div>
      <div v-if="reviews.length > 1" class="dots">
        <button
          v-for="(t, i) in reviews"
          :key="t.num"
          type="button"
          class="dots__btn"
          :aria-label="`Avis ${i + 1} sur ${reviews.length}`"
          :aria-current="i === active ? 'true' : undefined"
          @click="goTo(i)"
        >
          <span class="dots__dot" :class="{ 'dots__dot--on': i === active }" />
        </button>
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
          <p id="review-title" class="review__meta">
            <span class="who__name">{{ opened.nom }}</span>
            <span class="label-caps who__meta">{{ meta(opened) }}</span>
          </p>
          <button
            type="button"
            class="review__close"
            aria-label="Fermer"
            @click="closeReview"
          >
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
            <path
              d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"
            />
          </svg>
        </span>
        <blockquote class="review__quote">
          <p>{{ opened.citation }}</p>
        </blockquote>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
.fouilles {
  position: relative;
  padding: 3.5rem 0;
  overflow: hidden;
  scroll-margin-top: 4rem;
}
.fouilles__inner {
  display: flex;
  flex-direction: column;
  gap: 2.25rem;
}

/* Header: title block + Google rating block */
.head {
  display: grid;
  gap: 2rem;
  align-items: end;
}
/* Two-line title, both lines at the same size (client request) */
.headline {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.title {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: clamp(2rem, 8.5vw, 4.25rem);
  line-height: 0.95;
  letter-spacing: -0.02em;
}
/* Big white line on top, green accent line (.title-accent) below, as the hero title */
.title__lead {
  display: block;
}
.title__main {
  margin-top: 0.5rem;
}
.headline__text {
  max-width: 36rem;
  font-size: 1.125rem;
  line-height: 1.65;
  color: color-mix(in oklab, var(--foreground) 85%, var(--background));
}
.google {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding-bottom: 0.25rem;
}
.google__score {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.375rem 1rem;
  margin: 0;
}
.google__note {
  font-family: var(--font-display);
  font-size: 3.5rem;
  font-weight: 800;
  line-height: 1;
}
.google__count {
  margin: 0;
  color: var(--muted-foreground);
}
.google__links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.5rem;
  padding-top: 0.25rem;
}
.google__links a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-size: 0.9375rem;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 0.35em;
}
.google__links a:hover {
  color: var(--primary);
}
.stars {
  display: inline-flex;
  gap: 0.125rem;
}
.stars__icon {
  width: 1.125rem;
  height: 1.125rem;
  fill: color-mix(in oklab, var(--primary) 25%, transparent);
}
.stars__icon--on {
  fill: var(--primary);
}
/* Rating block: stars light up one after the other once the block is revealed.
   Only hidden while the reveal is pending, so content is never stuck dim. */
.google.reveal .stars__icon {
  transition:
    opacity 0.5s ease calc(0.7s + var(--i, 0) * 0.12s),
    transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1)
      calc(0.7s + var(--i, 0) * 0.12s);
}
.google.reveal:not(.is-visible) .stars__icon {
  opacity: 0;
  transform: scale(0.5) rotate(-20deg);
}
@media (prefers-reduced-motion: reduce) {
  .google.reveal .stars__icon {
    transition: none;
  }
  .google.reveal:not(.is-visible) .stars__icon {
    opacity: 1;
    transform: none;
  }
}

.who {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 1rem;
  margin: 0;
}
.who--rule {
  margin-top: auto;
  padding-top: 1rem;
  border-top: 1px solid var(--border);
}
.who__name {
  font-weight: 600;
}
.who__meta {
  color: var(--muted-foreground);
}

/* Three reviews side by side */
.columns {
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
}
.columns::-webkit-scrollbar {
  display: none;
}
.columns > .review-col {
  flex: 0 0 85%;
  scroll-snap-align: start;
}
.dots {
  display: flex;
  justify-content: center;
}
.dots__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  background: none;
  border: 0;
  cursor: pointer;
}
.dots__dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
  background: color-mix(in oklab, var(--foreground) 30%, transparent);
  transition:
    width 0.25s ease,
    background 0.25s ease;
}
.dots__dot--on {
  width: 1.5rem;
  background: var(--primary);
}
.review-col {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  margin: 0;
  padding: 1.5rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: color-mix(in oklab, var(--card) 60%, transparent);
}
.review-col__quote {
  margin: 0;
  font-size: 1.0625rem;
  line-height: 1.7;
  color: color-mix(in oklab, var(--foreground) 85%, transparent);
}
.review-col__quote p {
  margin: 0;
  white-space: pre-line;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 6;
  line-clamp: 6;
  overflow: hidden;
}
.more {
  align-self: flex-start;
  min-height: 44px;
  margin-block: -0.5rem;
  padding: 0;
  background: none;
  border: 0;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--primary);
  text-decoration: underline;
  text-underline-offset: 0.35em;
  cursor: pointer;
}
.more:hover {
  color: var(--foreground);
}

@media (min-width: 640px) {
  .fouilles {
    padding: 6rem 0;
  }
  .fouilles__inner {
    gap: 3.5rem;
  }
}
@media (min-width: 1024px) {
  .head {
    grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
    gap: 1.25rem 4rem;
    align-items: start;
  }
  /* Flatten the headline into the grid so the Google block can start on the
     title row instead of sitting at the bottom of the header */
  .headline {
    display: contents;
  }
  .headline > * {
    grid-column: 1;
  }
  .google {
    grid-column: 2;
    grid-row: 2 / span 2;
  }
  .columns {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.5rem;
    overflow: visible;
  }
  .columns > .review-col {
    flex: none;
  }
  .dots {
    display: none;
  }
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
  align-items: baseline;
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
</style>
