<script setup>
import { computed, ref } from "vue";
import SceneSection from "../components/SceneSection.vue";
import SpecimenCard from "../components/SpecimenCard.vue";
import { river as riverImg } from "../assets/scenes";
import { categories, partners } from "../data/partners";

const criteria = [
  {
    title: "Un suivi adapté",
    text: "Des conseils alignés sur votre niveau et vos objectifs.",
  },
  {
    title: "Des expertises complémentaires",
    text: "Des professionnels de confiance autour de votre pratique.",
  },
  {
    title: "Une progression durable",
    text: "Avancer à votre rythme, avec des repères concrets.",
  },
  {
    title: "Une relation humaine",
    text: "Un accompagnement fondé sur l'écoute et la confiance.",
  },
];

const selected = ref("all");
const query = ref("");

// Lowercase and strip accents so "kine" matches "Kinésithérapeute".
const normalize = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const sorted = [...partners].sort((a, b) =>
  String(a.num).localeCompare(String(b.num)),
);

const labelById = Object.fromEntries(categories.map((c) => [c.id, c.label]));

// Searchable text of each partner, computed once (the list is static)
const haystackByNum = Object.fromEntries(
  partners.map((p) => [
    p.num,
    normalize(
      [p.name, p.job, p.specialty, labelById[p.category], p.location].join(" "),
    ),
  ]),
);

// Every word of the query must appear somewhere in the partner's text
const matchesQuery = (p) => {
  const words = normalize(query.value).split(/\s+/).filter(Boolean);
  return words.every((w) => haystackByNum[p.num].includes(w));
};

const visible = computed(() =>
  sorted.filter(
    (p) =>
      (selected.value === "all" || p.category === selected.value) &&
      matchesQuery(p),
  ),
);

const searching = computed(() => normalize(query.value) !== "");

const currentCategory = computed(
  () => categories.find((c) => c.id === selected.value) || null,
);
</script>

<template>
  <div>
    <SceneSection
      :image="riverImg"
      alt="Tente éclairée au bord d'une rivière dans la jungle"
      mirror
      class="hero"
    >
      <div class="container hero__inner">
        <div class="hero__content">
          <p class="hero__kicker text-primary">
            Coaching sportif · Un réseau de confiance
          </p>
          <h1 class="display-title hero__title">
            <span class="display-title__main">Le réseau</span>
            <span class="display-title__accent">DinoTeam</span>
          </h1>
          <p class="hero__lede">
            Le coaching ne s'arrête pas à la séance. Je m'entoure de
            professionnels aux expertises complémentaires pour vous orienter et
            vous accompagner au mieux, selon vos objectifs.
          </p>
          <div class="hero__actions">
            <a href="#partenaires" class="btn btn--leaf btn--xl"
              >Découvrir le réseau</a
            >
            <RouterLink to="/faq#contact" class="btn btn--trail btn--xl"
              >Devenir partenaire</RouterLink
            >
          </div>
        </div>

        <!-- Values panel: one card, a header row, then a responsive grid -->
        <section class="adn" aria-labelledby="adn-title">
          <h2 id="adn-title" class="adn__title text-primary">
            Un accompagnement complet
          </h2>
          <ul v-reveal-stagger="{ step: 90, variant: 'up' }" class="adn__list">
            <li v-for="c in criteria" :key="c.title" class="adn__item">
              <span class="adn__name">{{ c.title }}</span>
              <span class="adn__text">{{ c.text }}</span>
            </li>
          </ul>
        </section>
      </div>
    </SceneSection>

    <section id="partenaires" class="directory">
      <div class="container">
        <div class="directory__top">
          <div v-reveal class="directory__head">
            <p class="label-caps text-primary">Les partenaires</p>
            <h2 class="directory__title">Explorer par <em>métier</em></h2>
          </div>

          <div v-reveal="{ variant: 'up', delay: 120 }" class="toolbar" role="search">
            <div class="field field--search">
              <label for="partner-search" class="field__label label-caps"
                >Rechercher</label
              >
              <input
                id="partner-search"
                v-model="query"
                type="search"
                class="field__input"
                placeholder="Nom, métier, catégorie, ville…"
                autocomplete="off"
                enterkeyhint="search"
              />
            </div>
            <div class="field field--select">
              <label for="partner-category" class="field__label label-caps"
                >Filtres</label
              >
              <div class="field__control">
                <select
                  id="partner-category"
                  v-model="selected"
                  class="field__input field__select"
                >
                  <option value="all">Toutes les catégories</option>
                  <option v-for="c in categories" :key="c.id" :value="c.id">
                    {{ c.label }}
                  </option>
                </select>
                <svg
                  class="field__chevron"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <p v-if="currentCategory" class="examples text-muted">
          {{ currentCategory.examples }}
        </p>

        <p class="label-caps text-muted count" aria-live="polite">
          {{ visible.length }} partenaire{{ visible.length > 1 ? "s" : "" }}
        </p>

        <div v-if="visible.length" v-reveal-stagger="{ step: 90, variant: 'up' }" class="grid">
          <SpecimenCard
            v-for="p in visible"
            :key="p.num"
            :partner="p"
            :category-label="labelById[p.category] || ''"
          />
        </div>
        <template v-else>
          <p class="empty text-muted">
            <template v-if="searching"
              >Aucun partenaire ne correspond à «
              {{ query.trim() }} ».</template
            >
            <template v-else
              >Aucun partenaire répertorié dans cette catégorie pour
              l'instant.</template
            >
          </p>
        </template>

        <!-- Join band: closes the directory -->
        <div v-reveal="{ variant: 'up' }" class="join">
          <div class="join__head">
            <span class="label-caps text-primary">Rejoindre le réseau</span>
            <h3 class="join__title">Et si c'était toi ?</h3>
          </div>
          <div class="join__body">
            <p class="join__text">
              Tu es professionnel et tu veux rejoindre le réseau ?
            </p>
            <RouterLink to="/faq#contact" class="btn btn--leaf btn--xl"
              >Prendre contact</RouterLink
            >
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  min-height: 92svh;
}
.hero__inner {
  display: grid;
  align-content: end;
  gap: 2rem;
  min-height: 92svh;
  padding-top: 8rem;
  padding-bottom: 3rem;
}
.hero__content {
  max-width: 42rem;
}
.hero__content > *,
.adn {
  animation: hero-enter 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}
.hero__content > :nth-child(1) {
  animation-delay: 0.08s;
}
.hero__content > :nth-child(2) {
  animation-delay: 0.16s;
}
.hero__content > :nth-child(3) {
  animation-delay: 0.24s;
}
.hero__content > :nth-child(4) {
  animation-delay: 0.32s;
}
.adn {
  animation-delay: 0.4s;
}
@keyframes hero-enter {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .hero__content > *,
  .adn {
    animation: none;
  }
}
.hero__kicker {
  margin: 0;
  font-size: 0.9375rem;
  font-weight: 600;
}
.hero__title {
  max-width: 12ch;
}
.hero__lede {
  max-width: 36rem;
  margin-top: 1.5rem;
  font-size: 1.0625rem;
  line-height: 1.7;
  color: color-mix(in oklab, var(--foreground) 88%, transparent);
  text-shadow: 0 1px 12px oklch(0.13 0.008 155 / 0.6);
}
.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1.75rem;
}

.adn {
  margin-top: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: oklch(0.13 0.008 155 / 0.78);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}
.adn__title {
  margin: 0;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--border);
  font-family: var(--font-sans);
  font-size: 0.9375rem;
  font-weight: 600;
  letter-spacing: 0;
  text-transform: none;
}
.adn__list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  margin: 0;
  padding: 0;
  list-style: none;
}
.adn__item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1.25rem 1.5rem 1.5rem;
}
.adn__item + .adn__item {
  border-top: 1px solid var(--border);
}
.adn__name {
  font-size: 1.0625rem;
  font-weight: 600;
}
.adn__text {
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--muted-foreground);
}

.directory {
  padding: 5rem 0 6rem;
  background: var(--background);
}
/* Narrower than the global container so the portrait cards stay compact */
.directory .container {
  max-width: 72rem;
}
.directory__top {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
}
/* Editorial heading: light sans with a green display word */
.directory__title {
  margin-top: 0.75rem;
  font-family: var(--font-sans);
  font-size: clamp(2.5rem, 8vw, 4.5rem);
  font-weight: 400;
  line-height: 1.05;
  letter-spacing: -0.035em;
  text-transform: none;
}
.directory__title em {
  color: var(--primary);
  font-family: var(--font-display);
  font-style: normal;
  font-weight: 800;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

/* Search + category filter: labelled fields with an underline only */
.toolbar {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
}
.field__label {
  color: var(--muted-foreground);
}
.field__control {
  position: relative;
}
.field__input {
  width: 100%;
  min-height: 44px;
  padding: 0.5rem 0;
  border: 0;
  border-bottom: 1px solid
    color-mix(in oklab, var(--foreground) 35%, transparent);
  border-radius: 0;
  background: transparent;
  color: var(--foreground);
  font: inherit;
  font-size: 1rem;
  transition: border-color 0.2s;
}
.field__input::placeholder {
  color: var(--muted-foreground);
}
.field__input:hover,
.field__input:focus {
  border-bottom-color: var(--primary);
}
.field__input:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 4px;
}
.field__select {
  padding-right: 2rem;
  appearance: none;
  color-scheme: dark;
  cursor: pointer;
  text-overflow: ellipsis;
}
.field__select option {
  background: var(--card);
  color: var(--foreground);
}
.field__chevron {
  position: absolute;
  top: 50%;
  right: 0.25rem;
  width: 0.875rem;
  height: 0.875rem;
  translate: 0 -50%;
  color: var(--muted-foreground);
  pointer-events: none;
}

.examples {
  margin-top: 1rem;
  font-size: 0.875rem;
}
/* Count with a hairline under it, separating the filters from the grid */
.count {
  margin-top: 3rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--border);
}
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2.5rem;
  margin-top: 2.5rem;
}
.empty {
  margin: 2.5rem 0 1.5rem;
  padding: 3rem 1.5rem;
  border: 1px dashed var(--border);
  text-align: center;
}

/* "Join" band: green hairline, serif italic title, text + button */
.join {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-top: 4.5rem;
  padding-top: 2.5rem;
  border-top: 1px solid var(--primary);
}
.join__head {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}
.join__title {
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 7vw, 3.5rem);
  font-weight: 800;
  letter-spacing: 0.03em;
  line-height: 1;
  text-transform: uppercase;
  text-transform: none;
}
.join__body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
}
.join__text {
  margin: 0;
  color: color-mix(in oklab, var(--foreground) 75%, transparent);
}

@media (min-width: 640px) {
  .toolbar {
    flex-direction: row;
    gap: 2rem;
  }
  .field--search {
    width: 16rem;
  }
  .field--select {
    width: 14rem;
  }
  .adn__list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .adn__item:nth-child(2) {
    border-top: 0;
    border-left: 1px solid var(--border);
  }
  .adn__item:nth-child(4) {
    border-left: 1px solid var(--border);
  }
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 3rem;
  }
  .join {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 2.5rem;
  }
}
@media (min-width: 1024px) {
  .hero__inner {
    grid-template-columns: minmax(0, 1.15fr) minmax(20rem, 0.85fr);
    align-content: center;
    align-items: end;
    column-gap: clamp(3rem, 7vw, 7rem);
    row-gap: 2rem;
    padding-top: 7rem;
    padding-bottom: 4rem;
  }
  .hero__content {
    max-width: 44rem;
  }
  .adn {
    align-self: end;
  }
  .adn__list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .adn__item + .adn__item {
    border-top: 1px solid var(--border);
    border-left: 0;
  }
  .adn__item:nth-child(2) {
    border-top: 0;
    border-left: 1px solid var(--border);
  }
  .adn__item:nth-child(4) {
    border-left: 1px solid var(--border);
  }
  .directory__top {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
  }
  .grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero__content > *,
  .adn {
    animation: none;
  }
}
</style>
