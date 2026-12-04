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

// Labelled rows under the name; empty values are skipped
const fields = computed(() =>
  [
    { label: 'Métier', value: jobLine.value, job: true },
    { label: 'Catégorie', value: props.categoryLabel },
    { label: 'Habitat', value: props.partner.location },
  ].filter((f) => f.value),
)

// Partners still waiting for their contacts show dimmed, non-clickable labels
const pending = computed(() => (props.partner.pendingLinks ? ['Instagram', 'E-mail', 'Téléphone'] : []))

const hasLinks = computed(
  () => Boolean(social.value || props.partner.email || props.partner.phone || props.partner.url),
)
</script>

<template>
  <!-- Specimen card: photo on its own (no header bar), specimen number above the name,
       labelled fields (job, category, place), links -->
  <article class="spec" :class="{ 'spec--gold': partner.gold }">
    <div class="spec__photo" :class="{ 'spec__photo--empty': !partner.photo }">
      <img
        v-if="partner.photo"
        :src="partner.photo"
        :alt="`${partner.name}, ${partner.job}`"
        loading="lazy"
      />
      <span v-else class="spec__placeholder label-caps">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-5-5L5 21" />
        </svg>
        Photo à venir
      </span>
    </div>

    <div class="spec__body">
      <span class="spec__num label-caps">Spécimen {{ partner.num }}</span>
      <h3 class="spec__name">{{ partner.name }}</h3>
      <dl v-if="fields.length" class="spec__fields">
        <div
          v-for="f in fields"
          :key="f.label"
          class="spec__field"
        >
          <dt class="spec__label label-caps">{{ f.label }}</dt>
          <dd class="spec__value" :class="{ 'spec__value--job text-primary': f.job }">{{ f.value }}</dd>
        </div>
      </dl>

      <ul v-if="pending.length" class="spec__links">
        <li v-for="label in pending" :key="label">
          <span class="spec__pending">{{ label }}<span class="spec__sr"> (bientôt)</span></span>
        </li>
      </ul>
      <ul v-else-if="hasLinks" class="spec__links">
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
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--card);
  font-size: 0.9375rem;
  transition: border-color 0.3s;
}
.spec__num {
  color: var(--primary);
  font-size: 0.6875rem;
}
.spec__photo {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1;
  overflow: hidden;
  background: var(--background);
}
.spec__photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  transition: scale 0.6s ease;
}
/* Missing photo: striped "to be filled" zone, as in the mockup */
.spec__photo--empty {
  background: repeating-linear-gradient(
    135deg,
    oklch(0.86 0.15 132 / 0.05) 0 12px,
    transparent 12px 24px
  );
}
.spec__placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  color: var(--primary);
  text-align: center;
}
.spec__placeholder svg {
  width: 1.75rem;
  height: 1.75rem;
}
.spec__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
  padding: 1.25rem 1.25rem 1.25rem;
}
.spec__name {
  font-size: 1.25rem;
  font-weight: 900;
  line-height: 1.05;
  letter-spacing: -0.01em;
}
/* Labelled rows (Métier / Catégorie / Habitat) split by a hairline */
.spec__fields {
  margin: 0.25rem 0 0.75rem;
}
.spec__field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.625rem 0;
  border-top: 1px solid var(--border);
}
.spec__label {
  margin: 0;
  color: var(--muted-foreground);
  font-size: 0.6875rem;
  letter-spacing: 0.08em;
}
.spec__value {
  margin: 0;
  overflow-wrap: anywhere;
}
.spec__value--job {
  font-weight: 500;
}
.spec__links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin: auto 0 0;
  padding: 1rem 0 0;
  list-style: none;
  border-top: 1px solid var(--border);
}
.spec__links a {
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.3em;
  overflow-wrap: anywhere;
  transition: color 0.2s;
}
.spec__pending {
  display: inline-block;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--muted-foreground);
  text-decoration: underline dashed;
  text-underline-offset: 0.3em;
}
.spec__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.spec__links a:hover {
  color: var(--primary);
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
/* Phones: a thumbnail next to the identity */
@media (max-width: 639px) {
  .spec {
    display: grid;
    grid-template-columns: 6.5rem minmax(0, 1fr);
    grid-template-areas: 'photo body';
  }
  .spec__photo {
    grid-area: photo;
    align-self: start;
    margin: 1rem 0 1rem 1rem;
    border-radius: calc(var(--radius) - 2px);
  }
  .spec__body {
    grid-area: body;
    padding: 1rem;
  }
  .spec__placeholder {
    gap: 0.375rem;
    font-size: 0.6rem;
  }
  .spec__placeholder svg {
    width: 1.25rem;
    height: 1.25rem;
  }
  .spec__name {
    font-size: 1.125rem;
  }
}
/* Highlighted partner (people who helped build the brand): gold frame and number */
.spec--gold {
  --gold: oklch(0.82 0.13 85);
  border-color: color-mix(in oklab, var(--gold) 70%, transparent);
  box-shadow: 0 0 32px -10px color-mix(in oklab, var(--gold) 55%, transparent);
}
.spec--gold .spec__field,
.spec--gold .spec__links {
  border-color: color-mix(in oklab, var(--gold) 35%, transparent);
}
.spec--gold .spec__num {
  color: var(--gold);
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .spec:not(.spec--gold):hover {
    border-color: color-mix(in oklab, var(--primary) 45%, transparent);
  }
  .spec:hover .spec__photo img {
    scale: 1.04;
  }
}
</style>
