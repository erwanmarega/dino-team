<script setup>
import BookingLink from "../BookingLink.vue";

// Key facts about the free assessment, shown as a small spec list
const bilan = [
  ["Durée", "30 min"],
  ["Prix", "Gratuit"],
  ["Engagement", "Aucun"],
];
</script>

<template>
  <section class="closing" aria-labelledby="closing-title">
    <div class="container closing__inner">
      <div class="closing__intro">
        <h2 id="closing-title" v-lines class="closing__title">
          <span>Prêt pour</span>
          <span class="title-outline">l'aventure&nbsp;?</span>
        </h2>
        <p v-reveal="{ variant: 'up', delay: 250 }" class="closing__text">
          Peu importe ton niveau, tes objectifs ou tes hésitations, prenons le
          temps d'en discuter. Tout commence par un échange !
        </p>
      </div>

      <div v-reveal="{ variant: 'right', delay: 150 }" class="closing__panel">
        <p class="label-caps text-primary">Le bilan</p>
        <dl v-reveal-stagger="{ step: 110, start: 400 }" class="closing__facts">
          <div v-for="[term, value] in bilan" :key="term" class="closing__fact">
            <dt>{{ term }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>
        <div class="closing__actions">
          <BookingLink class="btn btn--leaf btn--xl"
            >Réserver mon bilan gratuit</BookingLink
          >
          <RouterLink to="/faq#contact" class="closing__link"
            >Poser une question</RouterLink
          >
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.closing {
  overflow-x: clip;
  padding: 7rem 0;
  border-top: 1px solid var(--border);
  background: var(--background);
}
.closing__inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 4rem 6rem;
  align-items: start;
}

/* Left: bold-landing title (white line over an outlined line) and pitch */
.closing__intro {
  container-type: inline-size;
}
.closing__title {
  display: flex;
  flex-direction: column;
  font-size: clamp(2rem, 12.5cqi, 5.5rem);
  font-weight: 900;
  line-height: 0.95;
  letter-spacing: -0.02em;
  text-transform: uppercase;
}

.closing__text {
  max-width: 30rem;
  margin-top: 2.5rem;
  font-size: 1.0625rem;
  line-height: 1.7;
  color: color-mix(in oklab, var(--foreground) 85%, var(--background));
}

/* Right: assessment facts and actions */
.closing__panel {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.closing__facts {
  margin: 0;
  border-bottom: 1px solid var(--border);
}
.closing__fact {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 0;
  border-top: 1px solid var(--border);
}
.closing__fact dt {
  color: var(--muted-foreground);
}
.closing__fact dd {
  margin: 0;
  font-weight: 600;
  text-align: right;
}
.closing__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem 2rem;
  margin-top: 0.75rem;
}
.closing__link {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  font-weight: 600;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.35em;
}

/* One soft glow pulse on the main button once the panel is revealed */
.closing__panel.is-visible .closing__actions .btn {
  animation: closing-glow 2.2s ease-out 1.1s 1;
}
@keyframes closing-glow {
  0% {
    box-shadow: 0 0 0 0 color-mix(in oklab, var(--primary) 55%, transparent);
  }
  100% {
    box-shadow: 0 0 0 16px color-mix(in oklab, var(--primary) 0%, transparent);
  }
}
@media (prefers-reduced-motion: reduce) {
  .closing__panel.is-visible .closing__actions .btn {
    animation: none;
  }
}

@media (max-width: 900px) {
  .closing {
    padding: 5rem 0;
  }
  .closing__inner {
    grid-template-columns: minmax(0, 1fr);
  }
  .closing__text {
    margin-top: 1.5rem;
  }
}
@media (max-width: 480px) {
  .closing__actions,
  .closing__actions .btn {
    width: 100%;
  }
  .closing__actions {
    justify-content: center;
  }
}
</style>
