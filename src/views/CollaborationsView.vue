<script setup>
import { computed, ref } from "vue";
import SceneSection from "../components/SceneSection.vue";
import SectionHeading from "../components/SectionHeading.vue";
import SpecimenCard from "../components/SpecimenCard.vue";
import { river as riverImg } from "../assets/scenes";
import { categories, partners } from "../data/partners";

const criteria = [
  {
    title: "Professionnalisme et qualité",
    text: "Le travail bien fait n'est pas une option.",
  },
  {
    title: "Passion",
    text: "Exercer son métier par amour, avec l'envie de partager et de transmettre.",
  },
  {
    title: "Authenticité",
    text: "Des professionnels vrais, animés par des convictions sincères.",
  },
  {
    title: "Exigence",
    text: "Ne jamais cesser d'apprendre, de chercher à faire mieux et d'évoluer.",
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
  String(a.num).localeCompare(String(b.num))
);

const labelById = Object.fromEntries(categories.map((c) => [c.id, c.label]));

// Searchable text of each partner, computed once (the list is static)
const haystackByNum = Object.fromEntries(
  partners.map((p) => [
    p.num,
    normalize(
      [p.name, p.job, p.specialty, labelById[p.category], p.location].join(" ")
    ),
  ])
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
      matchesQuery(p)
  )
);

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
          <h1 class="display-title">
            <span class="display-title__main">Le réseau</span>
            <span class="display-title__accent">DinoTeam</span>
          </h1>
          <p class="hero__lede">
            Bienvenue au campement DinoTeam ! Un réseau de professionnels issus
            de différents univers, réunis par leur passion, leur savoir-faire et
            leurs valeurs communes. Découvre celles et ceux qui participent à
            cette aventure !
          </p>
          <p class="criteria__heading label-mono text-primary">
            L'ADN du campement
          </p>
          <ul class="criteria" aria-label="L'ADN du campement">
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
          <div class="toolbar">
            <div class="search" role="search">
              <label for="partner-search" class="sr-only"
                >Rechercher un nom, un métier, une catégorie ou un
                mot-clé</label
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
                placeholder="Nom, métier, catégorie, ville…"
                autocomplete="off"
                enterkeyhint="search"
              />
            </div>
            <div class="select">
              <label for="partner-category" class="sr-only">Catégorie</label>
              <select
                id="partner-category"
                v-model="selected"
                class="select__input"
              >
                <option value="all">Toutes les catégories</option>
                <option v-for="c in categories" :key="c.id" :value="c.id">
                  {{ c.label }}
                </option>
              </select>
              <svg
                class="select__chevron"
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
.hero__lede {
  margin-top: 1.5rem;
  max-width: 34rem;
  font-size: 1.0625rem;
  color: color-mix(in oklab, var(--foreground) 90%, transparent);
}
.criteria__heading {
  margin-top: 2rem;
}
.criteria {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
  margin: 0.75rem 0 0;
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
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
}
.toolbar .search {
  max-width: none;
}
.select {
  position: relative;
  width: 100%;
}
.select__input {
  width: 100%;
  min-height: 44px;
  padding: 0.5rem 2.75rem 0.5rem 1rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--card);
  color: var(--foreground);
  color-scheme: dark;
  font: inherit;
  font-size: 1rem;
  appearance: none;
  cursor: pointer;
  text-overflow: ellipsis;
  transition: border-color 0.2s;
}
.select__input:hover {
  border-color: var(--primary);
}
.select__input:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
  border-color: var(--primary);
}
.select__chevron {
  position: absolute;
  top: 50%;
  right: 1rem;
  width: 1.125rem;
  height: 1.125rem;
  translate: 0 -50%;
  color: var(--muted-foreground);
  pointer-events: none;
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
  .toolbar {
    flex-direction: row;
  }
  .toolbar .search {
    flex: 1;
  }
  .select {
    flex: 1;
  }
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
  .toolbar {
    width: 42rem;
  }
  .grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
