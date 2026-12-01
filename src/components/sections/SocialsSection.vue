<script setup>
import { computed } from 'vue'
import { site } from '../../config/site'

// Every network is listed; one without a link yet is shown dimmed ("bientôt")
const networks = computed(() => [
  { key: 'instagram', label: 'Instagram Enzo', href: site.socials.instagram },
  { key: 'instagram-dt', label: 'Instagram DinoTeam', href: site.socials.instagramDinoteam },
  { key: 'facebook', label: 'Facebook', href: site.socials.facebook },
  { key: 'youtube', label: 'YouTube', href: site.socials.youtube },
  { key: 'tiktok', label: 'TikTok', href: site.socials.tiktok },
  { key: 'google', label: 'Google', href: site.googleReviewsUrl },
])

const phoneHref = computed(() => `tel:${site.phone.replace(/\s+/g, '')}`)
</script>

<template>
  <section id="reseaux" class="soc">
    <p class="label-mono text-muted"><span class="text-primary">II</span> · Réseaux</p>
    <p class="soc__intro text-muted">
      La jungle ne s'arrête pas ici ! Retrouve-nous sur nos différents réseaux pour apprendre, découvrir, partager ou tout simplement échanger avec nous !
    </p>
    <p class="soc__tip text-muted">Écris « DINO » en DM sur Instagram pour ton 1er bilan offert.</p>

    <ul class="soc__grid">
      <li v-for="n in networks" :key="n.key">
        <component
          :is="n.href ? 'a' : 'span'"
          :href="n.href || undefined"
          :target="n.href ? '_blank' : undefined"
          :rel="n.href ? 'noopener' : undefined"
          class="soc__link"
          :class="{ 'soc__link--off': !n.href }"
        >
          <svg class="soc__icon" viewBox="0 0 24 24" aria-hidden="true">
            <template v-if="n.key.startsWith('instagram')">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
            </template>
            <template v-else-if="n.key === 'facebook'">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <path d="M16 21v-7h2.5l.5-3H16V9.5C16 8.6 16.6 8 17.5 8H19V5.2C18.5 5.1 17.7 5 17 5c-2.2 0-4 1.5-4 4v2h-2.5v3H13v7" />
            </template>
            <template v-else-if="n.key === 'tiktok'">
              <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" />
              <path d="M14 3c.4 2.6 2 4.2 5 4.5" />
            </template>
            <template v-else-if="n.key === 'youtube'">
              <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
              <path d="M10 9.5v5l4.5-2.5z" fill="currentColor" stroke="none" />
            </template>
            <template v-else-if="n.key === 'google'">
              <path d="M20.5 12.2c0-.6-.1-1.1-.2-1.6H12v3.1h4.8a4.1 4.1 0 0 1-1.8 2.7" />
              <path d="M12 21c2.4 0 4.5-.8 6-2.2l-3-2.3A5.4 5.4 0 0 1 6.6 13.9" />
              <path d="M6.6 13.9A5.4 5.4 0 0 1 6.6 10.1" />
              <path d="M6.6 10.1A5.4 5.4 0 0 1 15 7.400l2.300-2.300A9 9 0 0 0 3 12c0 1.400.3 2.800 1 4" />
            </template>
          </svg>
          <span class="soc__name">{{ n.label }}</span>
          <span v-if="!n.href" class="soc__sr">(bientôt)</span>
        </component>
      </li>
    </ul>

    <ul class="soc__lines card">
      <li>
        <svg class="soc__lico" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
        <a v-if="site.email" :href="`mailto:${site.email}`" class="soc__chip label-mono">{{ site.email }}</a>
        <span v-else>[EMAIL]</span>
      </li>
      <li>
        <svg class="soc__lico" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
        </svg>
        <a v-if="site.phone" :href="phoneHref" class="soc__chip label-mono">{{ site.phone }}</a>
        <span v-else>[TÉLÉPHONE]</span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.soc {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.soc__intro {
  margin: 0;
  font-size: 0.9rem;
}
.soc__tip {
  margin: 0;
  font-size: 0.8rem;
}
.soc__grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
}
.soc__link {
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 0.25rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--card);
  color: var(--foreground);
  transition: border-color 0.2s;
}
.soc__link--off {
  opacity: 0.45;
  cursor: default;
}
.soc__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
a.soc__link:hover,
a.soc__link:focus-visible {
  border-color: var(--primary);
}
.soc__icon {
  width: 1.5rem;
  height: 1.5rem;
  fill: none;
  stroke: var(--muted-foreground);
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: stroke 0.2s;
}
a.soc__link:hover .soc__icon,
a.soc__link:focus-visible .soc__icon {
  stroke: var(--primary);
}
.soc__name {
  font-size: 0.75rem;
  text-align: center;
  overflow-wrap: anywhere;
  font-weight: 600;
}
.soc__lines {
  list-style: none;
  margin: 0;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.soc__lines li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}
/* Green dashed tag, same family as the review chips */
.soc__chip {
  min-width: 0;
  padding: 0.4rem 0.75rem;
  border: 1px dashed color-mix(in oklab, var(--primary) 50%, transparent);
  border-radius: 2px;
  background: repeating-linear-gradient(
    135deg,
    color-mix(in oklab, var(--primary) 5%, transparent) 0 10px,
    transparent 10px 20px
  );
  color: var(--primary);
  font-size: 0.8rem;
  overflow-wrap: anywhere;
  transition:
    border-color 0.2s,
    background-color 0.2s;
}
.soc__chip:hover {
  border-color: var(--primary);
  background-color: color-mix(in oklab, var(--primary) 10%, transparent);
}
.soc__lico {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
  fill: none;
  stroke: var(--primary);
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
@media (min-width: 640px) {
  .soc__link {
    padding: 1rem;
  }
}
</style>
