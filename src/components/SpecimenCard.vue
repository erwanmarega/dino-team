<script setup>
import { computed } from 'vue'

const props = defineProps({
  partner: { type: Object, required: true },
  categoryLabel: { type: String, default: '' },
})

const socialLabels = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  x: 'X',
}

const code = computed(() => `DT-0${String(props.partner.num).padStart(3, '0')}`)

// Only one social link is displayed: Instagram if present, else the first non-empty one
const social = computed(() => {
  const entries = Object.entries(props.partner.socials || {}).filter(([, href]) => href)
  const [key, href] = entries.find(([k]) => k === 'instagram') || entries[0] || []
  if (!href) return null
  return {
    href,
    label: socialLabels[key] || key.charAt(0).toUpperCase() + key.slice(1),
  }
})

const jobLine = computed(() =>
  [props.partner.job, props.partner.specialty].filter(Boolean).join(' · '),
)
</script>

<template>
  <article class="spec glass shadow-card" :class="{ 'spec--gold': partner.gold }">
    <div class="spec__head">
      <span class="label-mono text-primary">Partenaire {{ partner.num }}</span>
      <span class="label-mono text-muted">{{ code }}</span>
    </div>

    <!-- Photo + identity: stacked from 640px, side by side (thumbnail) on phones -->
    <div class="spec__top">
      <div class="spec__photo">
        <img
          v-if="partner.photo"
          :src="partner.photo"
          :alt="`${partner.name}, ${partner.job}`"
          loading="lazy"
        />
        <span v-else class="spec__placeholder label-mono">[PHOTO]</span>
      </div>
      <div class="spec__id">
        <h3 class="spec__name">{{ partner.name }}</h3>
        <div v-if="jobLine" class="spec__jobrow">
          <span class="label-mono text-muted">Métier</span>
          <span class="spec__job text-primary">{{ jobLine }}</span>
        </div>
      </div>
    </div>

    <div class="spec__body">

      <dl v-if="categoryLabel || partner.location" class="spec__rows">
        <div v-if="categoryLabel" class="spec__row">
          <dt class="label-mono text-muted">Catégorie</dt>
          <dd>{{ categoryLabel }}</dd>
        </div>
        <div v-if="partner.location" class="spec__row">
          <dt class="label-mono text-muted">Habitat</dt>
          <dd>{{ partner.location }}</dd>
        </div>
      </dl>

      <ul
        v-if="partner.url || social || partner.email || partner.phone"
        class="spec__links"
      >
        <li v-if="social">
          <a :href="social.href" target="_blank" rel="noopener">{{ social.label }}</a>
        </li>
        <li v-if="partner.email">
          <a :href="`mailto:${partner.email}`">E-mail</a>
        </li>
        <li v-if="partner.phone">
          <a :href="`tel:${partner.phone.replace(/\s+/g, '')}`">{{ partner.phone }}</a>
        </li>
        <li v-if="partner.url">
          <a :href="partner.url" target="_blank" rel="noopener">Site</a>
        </li>
      </ul>
    </div>
  </article>
</template>

<style scoped>
.spec {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid color-mix(in oklab, var(--primary) 30%, transparent);
  border-radius: var(--radius);
  font-size: 0.875rem;
  transition:
    translate 0.3s ease,
    border-color 0.3s ease;
}
.spec__head {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.625rem 1rem;
  border-bottom: 1px solid color-mix(in oklab, var(--primary) 20%, transparent);
}
.spec__photo {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--card);
  border-bottom: 1px solid var(--border);
}
.spec__photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
}
.spec__placeholder {
  color: var(--muted-foreground);
}
.spec__id {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1.25rem 1rem 0;
}
.spec__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.75rem 1rem 1.25rem;
}
.spec__name {
  font-size: 2rem;
  font-weight: 800;
  line-height: 1;
}
/* Phones: square thumbnail next to the name instead of a full-width photo,
   which roughly halves the card height. */
@media (max-width: 639px) {
  .spec__top {
    display: grid;
    grid-template-columns: 6.5rem minmax(0, 1fr);
    align-items: center;
    gap: 1rem;
    padding: 1rem 1rem 0;
  }
  .spec__photo {
    aspect-ratio: 1;
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }
  .spec__id {
    gap: 0.5rem;
    padding: 0;
  }
  .spec__name {
    font-size: 1.625rem;
  }
  .spec__body {
    padding-top: 1rem;
  }
  /* Raised specificity: .spec__row is declared further down */
  .spec .spec__row {
    grid-template-columns: 6.5rem 1fr;
  }
}
.spec__rows {
  margin: 0;
}
.spec__row {
  display: grid;
  grid-template-columns: 7.5rem 1fr;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0;
  border-top: 1px solid var(--border);
}
.spec__row:last-child {
  border-bottom: 1px solid var(--border);
}
.spec__row dd {
  margin: 0;
  font-weight: 500;
}
.spec__jobrow {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid color-mix(in oklab, var(--primary) 25%, transparent);
}
.spec__job {
  font-weight: 600;
}
.spec__links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin: auto 0 0;
  padding: 0.875rem 0 0;
  list-style: none;
  border-top: 1px solid var(--border);
}
.spec__links a {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  /* Underline (not a border) so it stays under the text when the link grows taller */
  text-decoration: underline;
  text-decoration-color: color-mix(in oklab, var(--primary) 50%, transparent);
  text-underline-offset: 0.4em;
  overflow-wrap: anywhere;
}
/* Touch screens: 44px-tall tap targets; the row height replaces the row gap */
@media (pointer: coarse) {
  .spec__links {
    row-gap: 0;
    padding-top: 0.25rem;
  }
  .spec__links a {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
  }
}
/* Highlighted partner: gold frame and soft gold glow */
.spec--gold {
  --gold: oklch(0.82 0.13 85);
  border: 2px solid var(--gold);
  box-shadow:
    0 0 0 1px color-mix(in oklab, var(--gold) 35%, transparent),
    0 0 28px -6px color-mix(in oklab, var(--gold) 55%, transparent);
}
.spec--gold .spec__jobrow {
  border-top-color: color-mix(in oklab, var(--gold) 40%, transparent);
}
.spec--gold .spec__head {
  border-bottom-color: color-mix(in oklab, var(--gold) 40%, transparent);
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .spec:hover {
    translate: 0 -6px;
    border-color: var(--primary);
  }
  .spec--gold:hover {
    border-color: var(--gold);
  }
}
</style>
