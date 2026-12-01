<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import SceneSection from "../components/SceneSection.vue";
import SectionHeading from "../components/SectionHeading.vue";
import SpecimenCard from "../components/SpecimenCard.vue";
import { river as riverImg } from "../assets/scenes";
import { categories, partners } from "../data/partners";

const criteria = [
  {
    title: "Sérieux",
    text: "Des professionnels fiables, ponctuels et transparents.",
  },
  {
    title: "Compétence",
    text: "Un vrai savoir-faire, reconnu dans leur domaine.",
  },
  {
    title: "Passion du métier",
    text: "Ils aiment ce qu'ils font, et ça se voit.",
  },
  { title: "Travail de qualité", text: "Un résultat soigné, sans compromis." },
];

const selected = ref("all");
const query = ref("");
const location = ref("");

// Filters panel: edits are drafted, then committed by "Appliquer les filtres"
const panelOpen = ref(false);
const draftCategory = ref("all");
const draftLocation = ref("");
const filtersRoot = ref(null);
const toggleButton = ref(null);

// Lowercase and strip accents so "kine" matches "Kinésithérapeute".
const normalize = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const sorted = [...partners].sort((a, b) =>
  String(a.num).localeCompare(String(b.num))
);

const labelById = Object.fromEntries(categories.map((c) => [c.id, c.label]));

// Searchable text of each partner, computed once (the list is static)
const haystackByNum = Object.fromEntries(
  partners.map((p) => [
    p.num,
    normalize(
      [
        p.name,
        p.job,
        p.specialty,
        labelById[p.category],
        p.location,
        p.description,
      ].join(" ")
    ),
  ])
);

// Every word of the query must appear somewhere in the partner's text
const matchesQuery = (p) => {
  const words = normalize(query.value).split(/\s+/).filter(Boolean);
  return words.every((w) => haystackByNum[p.num].includes(w));
};

const matchesLocation = (p) =>
  !normalize(location.value) ||
  normalize(p.location).includes(normalize(location.value));

const visible = computed(() =>
  sorted.filter(
    (p) =>
      (selected.value === "all" || p.category === selected.value) &&
      matchesLocation(p) &&
      matchesQuery(p)
  )
);

const activeFilterCount = computed(
  () => (selected.value !== "all" ? 1 : 0) + (normalize(location.value) ? 1 : 0)
);

const openPanel = () => {
  draftCategory.value = selected.value;
  draftLocation.value = location.value;
  panelOpen.value = true;
};
const closePanel = ({ restoreFocus = true } = {}) => {
  panelOpen.value = false;
  if (restoreFocus) toggleButton.value?.focus();
};
const togglePanel = () => (panelOpen.value ? closePanel() : openPanel());
const applyFilters = () => {
  selected.value = draftCategory.value;
  location.value = draftLocation.value;
  closePanel();
};
const resetFilters = () => {
  draftCategory.value = "all";
  draftLocation.value = "";
  selected.value = "all";
  location.value = "";
};

const onPointerDown = (e) => {
  if (filtersRoot.value && !filtersRoot.value.contains(e.target)) {
    closePanel({ restoreFocus: false });
  }
};
const onKeydown = (e) => {
  if (e.key === "Escape") closePanel();
};
watch(panelOpen, (open) => {
  const method = open ? "addEventListener" : "removeEventListener";
  document[method]("pointerdown", onPointerDown);
  document[method]("keydown", onKeydown);
});
onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onPointerDown);
  document.removeEventListener("keydown", onKeydown);
});

const searching = computed(() => normalize(query.value) !== "");

const currentCategory = computed(
  () => categories.find((c) => c.id === selected.value) || null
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
        <div class="hero__content animate-rise">
          <p class="label-mono text-primary">
            02 — Collaborations · Le campement
          </p>
          <h1 class="hero__title">
            Le réseau <span class="text-primary">DinoTeam</span>
          </h1>
          <p class="hero__lede">
            DinoTeam ne travaille qu'avec des professionnels sérieux, compétents
            et passionnés par leur métier, qui livrent un travail de qualité.
            L'objectif : un réseau qui grandit, de métiers variés, réunis par
            une identité commune.
          </p>
          <ul class="criteria" aria-label="Critères de sélection">
            <li
              v-for="c in criteria"
              :key="c.title"
              class="criteria__item glass"
            >
              <span class="criteria__title">{{ c.title }}</span>
              <span class="criteria__text">{{ c.text }}</span>
            </li>
          </ul>
        </div>
      </div>
    </SceneSection>

    <section class="directory">
      <div class="container">
        <div class="directory__head">
          <SectionHeading
            kicker="Les partenaires"
            title="Explorer par métier"
          />
          <div ref="filtersRoot" class="toolbar">
            <div class="search" role="search">
              <label for="partner-search" class="sr-only"
                >Rechercher un métier ou un partenaire</label
              >
              <svg
                class="search__icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                id="partner-search"
                v-model="query"
                type="search"
                class="search__input"
                placeholder="Rechercher un métier…"
                autocomplete="off"
                enterkeyhint="search"
              />
            </div>
            <button
              ref="toggleButton"
              type="button"
              class="filters-btn"
              :class="{ 'filters-btn--active': activeFilterCount > 0 }"
              aria-haspopup="dialog"
              aria-controls="filters-panel"
              :aria-expanded="panelOpen"
              @click="togglePanel"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
                <circle cx="16" cy="7" r="2" />
                <circle cx="8" cy="17" r="2" />
              </svg>
              Filtres
              <span v-if="activeFilterCount" class="filters-btn__badge">{{
                activeFilterCount
              }}</span>
            </button>

            <div
              v-if="panelOpen"
              id="filters-panel"
              class="panel glass shadow-card"
              role="dialog"
              aria-label="Filtres"
            >
              <div class="panel__head">
                <h3 class="panel__title">Filtres</h3>
                <button
                  type="button"
                  class="panel__close"
                  aria-label="Fermer les filtres"
                  @click="closePanel()"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    aria-hidden="true"
                  >
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>

              <fieldset class="panel__group">
                <legend class="panel__legend">Catégories professionnelles</legend>
                <div class="panel__list">
                  <label class="radio">
                    <input
                      v-model="draftCategory"
                      type="radio"
                      name="partner-category"
                      value="all"
                    />
                    <span class="radio__dot" aria-hidden="true"></span>
                    <span>Toutes les catégories</span>
                  </label>
                  <label v-for="c in categories" :key="c.id" class="radio">
                    <input
                      v-model="draftCategory"
                      type="radio"
                      name="partner-category"
                      :value="c.id"
                    />
                    <span class="radio__dot" aria-hidden="true"></span>
                    <span>{{ c.label }}</span>
                  </label>
                </div>
              </fieldset>

              <div class="panel__group panel__group--loc">
                <label for="partner-location" class="panel__legend"
                  >Localisation</label
                >
                <input
                  id="partner-location"
                  v-model="draftLocation"
                  type="text"
                  class="panel__input"
                  placeholder="Ville ou département"
                  autocomplete="off"
                  @keydown.enter.prevent="applyFilters"
                />
              </div>

              <div class="panel__actions">
                <button type="button" class="panel__apply" @click="applyFilters">
                  Appliquer les filtres
                </button>
                <button type="button" class="panel__reset" @click="resetFilters">
                  Réinitialiser
                </button>
              </div>
            </div>
          </div>
        </div>

        <p v-if="currentCategory" class="examples text-muted">
          {{ currentCategory.examples }}
        </p>

        <p class="label-mono text-muted count" aria-live="polite">
          {{ visible.length }} partenaire{{ visible.length > 1 ? "s" : "" }}
        </p>

        <div v-if="visible.length" class="grid">
          <SpecimenCard
            v-for="p in visible"
            :key="p.num"
            :partner="p"
            :category-label="labelById[p.category] || ''"
          />
          <RouterLink to="/faq#contact" class="join">
            <span class="label-mono text-primary">Rejoindre le réseau</span>
            <span class="join__title">Et si c'était toi ?</span>
            <span class="join__text text-muted"
              >Tu es professionnel et tu veux rejoindre le réseau ? Prendre
              contact.</span
            >
          </RouterLink>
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
          <RouterLink to="/faq#contact" class="btn btn--leaf btn--xl"
            >Prendre contact</RouterLink
          >
        </template>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  min-height: 92svh;
}
.hero__inner {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 92svh;
  padding-top: 7rem;
  padding-bottom: 4rem;
}
.hero__content {
  max-width: 42rem;
}
.hero__title {
  margin-top: 1.25rem;
  font-size: clamp(2.75rem, 13vw, 6rem);
  font-weight: 900;
  line-height: 1;
  overflow-wrap: break-word;
}
.hero__lede {
  margin-top: 1.5rem;
  max-width: 34rem;
  font-size: 1.0625rem;
  color: color-mix(in oklab, var(--foreground) 90%, transparent);
}
.criteria {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
  margin: 2rem 0 0;
  padding: 0;
  list-style: none;
}
.criteria__item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
}
.criteria__title {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--primary);
}
.criteria__text {
  font-size: 0.75rem;
  color: var(--muted-foreground);
}

.directory {
  padding: 5rem 0;
  background: var(--background);
}
.directory__head {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.search {
  position: relative;
  width: 100%;
  max-width: 22rem;
}
.search__icon {
  position: absolute;
  top: 50%;
  left: 1rem;
  width: 1.125rem;
  height: 1.125rem;
  translate: 0 -50%;
  color: var(--muted-foreground);
  pointer-events: none;
}
.search__input {
  width: 100%;
  min-height: 44px;
  padding: 0.5rem 1rem 0.5rem 2.75rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--card);
  color: var(--foreground);
  font: inherit;
  font-size: 1rem;
  transition: border-color 0.2s;
}
.search__input::placeholder {
  color: var(--muted-foreground);
}
.search__input:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
  border-color: var(--primary);
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.toolbar {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
}
.toolbar .search {
  flex: 1;
  max-width: 22rem;
}
@media (min-width: 1024px) {
  .toolbar {
    width: auto;
  }
}
.filters-btn {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 0.5rem;
  min-height: 44px;
  padding: 0.5rem 1.125rem;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 999px;
  color: var(--foreground);
  font: inherit;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;
}
.filters-btn svg {
  width: 1.125rem;
  height: 1.125rem;
}
.filters-btn:hover,
.filters-btn[aria-expanded="true"],
.filters-btn--active {
  border-color: var(--primary);
}
.filters-btn:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}
.filters-btn__badge {
  display: inline-grid;
  place-items: center;
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 0.25rem;
  border-radius: 999px;
  background: var(--primary);
  color: var(--primary-foreground);
  font-size: 0.75rem;
}
.panel {
  position: absolute;
  top: calc(100% + 0.75rem);
  right: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: min(100%, 22rem);
  max-height: calc(100svh - 8rem);
  padding: 1rem 1.25rem;
  overflow-y: auto;
  border: 1px solid color-mix(in oklab, var(--primary) 40%, transparent);
  border-radius: var(--radius);
  background: color-mix(in oklab, var(--background) 92%, transparent);
}
.panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--border);
}
.panel__title {
  font-size: 1.125rem;
  font-weight: 700;
}
.panel__close {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: -0.5rem -0.75rem -0.5rem 0;
  background: none;
  border: 0;
  color: var(--foreground);
  cursor: pointer;
}
.panel__close svg {
  width: 1.125rem;
  height: 1.125rem;
}
.panel__group {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.panel__legend {
  display: block;
  margin-bottom: 0.25rem;
  padding: 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--primary);
}
.panel__list {
  display: flex;
  flex-direction: column;
}
.radio {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 40px;
  cursor: pointer;
  font-size: 0.9375rem;
}
.radio input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.radio__dot {
  flex: none;
  width: 1.375rem;
  height: 1.375rem;
  border: 1.5px solid var(--foreground);
  border-radius: 50%;
  transition: background-color 0.15s, box-shadow 0.15s;
}
.radio input:checked + .radio__dot {
  background: var(--primary);
  box-shadow: inset 0 0 0 4px var(--background);
  border-color: var(--primary);
}
.radio input:focus-visible + .radio__dot {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}
.panel__group--loc {
  padding-top: 0.75rem;
  border-top: 1px solid var(--border);
}
.panel__input {
  width: 100%;
  min-height: 44px;
  padding: 0.5rem 1rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--card);
  color: var(--foreground);
  font: inherit;
  font-size: 1rem;
}
.panel__input::placeholder {
  color: var(--muted-foreground);
}
.panel__input:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
  border-color: var(--primary);
}
.panel__actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}
.panel__apply {
  width: 100%;
  min-height: 44px;
  border: 0;
  border-radius: 999px;
  background: var(--primary);
  color: var(--primary-foreground);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.panel__reset {
  min-height: 40px;
  padding: 0 1rem;
  background: none;
  border: 0;
  color: var(--foreground);
  font: inherit;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
}
/* Phones: shorter "join" card (declared after .join below, so raised specificity) */
@media (max-width: 639px) {
  .grid .join {
    min-height: 10rem;
  }
}
.examples {
  margin-top: 1rem;
  font-size: 0.875rem;
}
.count {
  margin-top: 1.5rem;
}
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  margin-top: 1rem;
}
.empty {
  margin: 1rem 0 1.5rem;
  padding: 3rem 1.5rem;
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  text-align: center;
}
.join {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  min-height: 16rem;
  padding: 1.5rem;
  border: 1px dashed color-mix(in oklab, var(--primary) 50%, transparent);
  border-radius: var(--radius);
  text-align: center;
  transition: background-color 0.2s;
}
.join:hover {
  background: var(--color-accent);
}
.join__title {
  font-family: var(--font-display);
  font-size: 1.875rem;
  font-weight: 700;
  text-transform: uppercase;
}
.join__text {
  font-size: 0.875rem;
}

@media (min-width: 640px) {
  .criteria {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (min-width: 1024px) {
  .directory__head {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
  }
  .grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
