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

// "Category — Location", skipping whichever is empty
const metaLine = computed(() =>
  [props.categoryLabel, props.partner.location].filter(Boolean).join(' — '),
)

// Partners still waiting for their contacts show dimmed, non-clickable labels
const pending = computed(() => (props.partner.pendingLinks ? ['Instagram', 'E-mail', 'Téléphone'] : []))

const hasLinks = computed(
  () => Boolean(social.value || props.partner.email || props.partner.phone || props.partner.url),
)
</script>

<template>
  <!-- Editorial card: photo, serif name + number, job, meta line, underlined links -->
  <article class="spec" :class="{ 'spec--gold': partner.gold }">
    <div class="spec__photo">
      <img
        v-if="partner.photo"
        :src="partner.photo"
        :alt="`${partner.name}, ${partner.job}`"
        loading="lazy"
      />
      <span v-else class="spec__placeholder label-caps">Photo à venir</span>
    </div>

    <div class="spec__body">
      <div class="spec__id">
        <h3 class="spec__name">{{ partner.name }}</h3>
        <span class="spec__num label-caps">{{ partner.num }}</span>
      </div>

      <p v-if="jobLine" class="spec__job">
        <span class="spec__job-label label-caps">Métier</span>
        <span class="text-primary">{{ jobLine }}</span>
      </p>

      <p v-if="metaLine" class="spec__meta">{{ metaLine }}</p>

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
  gap: 1.25rem;
  font-size: 0.9375rem;
}
.spec__photo {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background: var(--card);
}
.spec__photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  transition: scale 0.6s ease;
}
.spec__placeholder {
  padding: 0.5rem;
  color: var(--muted-foreground);
  text-align: center;
}
.spec__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.875rem;
  min-width: 0;
}
.spec__id {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}
.spec__name {
  min-width: 0;
  font-family: var(--font-sans);
  font-size: 1.75rem;
  font-weight: 500;
  line-height: 1.15;
  letter-spacing: -0.02em;
  text-transform: none;
}
.spec__num {
  flex: none;
  color: var(--primary);
}
.spec__job {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 0.625rem;
  margin: 0;
}
.spec__job-label {
  color: var(--muted-foreground);
  font-size: 0.65rem;
}
.spec__meta {
  margin: 0;
  color: color-mix(in oklab, var(--foreground) 75%, transparent);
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
/* Phones: thumbnail next to the identity instead of a full-width photo */
@media (max-width: 639px) {
  .spec {
    display: grid;
    grid-template-columns: 6.5rem minmax(0, 1fr);
    align-items: start;
    gap: 1rem;
  }
  .spec__placeholder {
    font-size: 0.6rem;
  }
  .spec__body {
    gap: 0.5rem;
  }
  .spec__name {
    font-size: 1.5rem;
  }
}
/* Highlighted partner (people who helped build the brand): gold photo frame and number */
.spec--gold {
  --gold: oklch(0.82 0.13 85);
}
.spec--gold .spec__photo {
  outline: 2px solid var(--gold);
  outline-offset: -2px;
  box-shadow: 0 0 32px -8px color-mix(in oklab, var(--gold) 60%, transparent);
}
.spec--gold .spec__num {
  color: var(--gold);
}
.spec--gold .spec__links {
  border-top-color: color-mix(in oklab, var(--gold) 40%, transparent);
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .spec:hover .spec__photo img {
    scale: 1.04;
  }
}
</style>
