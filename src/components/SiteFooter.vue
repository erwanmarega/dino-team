<script setup>
import { computed } from 'vue'
import SiteLogo from './SiteLogo.vue'
import { site } from '../config/site'

const year = new Date().getFullYear()

// 24x24 filled/stroked glyphs, inline to avoid an icon library
const icons = {
  instagram:
    'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-2.2a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z',
  facebook: 'M14 8V6.5c0-.8.2-1.5 1.5-1.5H17V2h-2.5C11.7 2 10 3.7 10 6.3V8H7.5v3H10v11h4V11h2.7l.5-3H14Z',
  tiktok:
    'M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.2v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.6a5.8 5.8 0 1 0 5 5.8V9.1a7.4 7.4 0 0 0 4.3 1.4V7.3a4.3 4.3 0 0 1-3.2-1.5Z',
  google:
    'M21.8 10.2H12v3.9h5.6c-.5 2.4-2.5 3.9-5.6 3.9a6.1 6.1 0 0 1 0-12.2c1.5 0 2.8.5 3.8 1.4l2.8-2.8A10 10 0 0 0 12 2a10 10 0 0 0 0 20c5.8 0 9.6-4 9.6-9.7 0-.7-.1-1.4-.2-2.1h.4Z',
  youtube:
    'M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8C22 15.2 22 12 22 12s0-3.2-.4-4.8ZM10 15V9l5.2 3-5.2 3Z',
}

// Every network is listed; one without a link yet is shown dimmed ("bientôt")
const socials = computed(() => [
  { key: 'insta-enzo', icon: 'instagram', label: 'Enzo', name: 'Instagram d’Enzo', href: site.socials.instagram },
  { key: 'insta-dt', icon: 'instagram', label: 'DinoTeam', name: 'Instagram DinoTeam', href: site.socials.instagramDinoteam },
  { key: 'facebook', icon: 'facebook', label: 'Facebook', name: 'Facebook', href: site.socials.facebook },
  { key: 'youtube', icon: 'youtube', label: 'YouTube', name: 'YouTube', href: site.socials.youtube },
  { key: 'tiktok', icon: 'tiktok', label: 'TikTok', name: 'TikTok', href: site.socials.tiktok },
  { key: 'google', icon: 'google', label: 'Google', name: 'Avis Google', href: site.googleReviewsUrl },
])

const legal = [
  { label: 'Mentions légales', to: '/mentions-legales' },
  { label: 'CGV', to: '/cgv' },
  { label: 'Politique de confidentialité', to: '/confidentialite' },
]
</script>

<template>
  <footer class="footer bg-forest-gradient">
    <div class="footer__grid">
      <div>
        <div class="footer__brand">
          <SiteLogo :size="48" alt="" />
          <span class="footer__name">DinoTeam</span>
        </div>
        <p class="footer__tag text-muted">
          Bien plus qu'une marque, une communauté qui apprend, partage et évolue ensemble.
        </p>
      </div>

      <div>
        <h2 class="footer__title label-caps text-primary">Contact</h2>
        <ul class="footer__list footer__list--contact">
          <li v-if="site.email">
            <a :href="`mailto:${site.email}`" class="footer__link footer__contact">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              {{ site.email }}
            </a>
          </li>
          <li v-if="site.phone">
            <a :href="`tel:${site.phone.replace(/\s+/g, '')}`" class="footer__link footer__contact">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
              </svg>
              {{ site.phone }}
            </a>
          </li>
        </ul>
        <h2 class="footer__title footer__title--socials label-caps text-primary">
          Retrouve-nous sur les réseaux
        </h2>
        <ul class="footer__socials">
          <li v-for="s in socials" :key="s.key">
            <component
              :is="s.href ? 'a' : 'span'"
              :href="s.href || undefined"
              :target="s.href ? '_blank' : undefined"
              :rel="s.href ? 'noopener' : undefined"
              class="footer__social"
              :class="{ 'footer__social--off': !s.href }"
              :aria-label="s.href ? s.name : undefined"
              :title="s.href ? undefined : 'Bientôt'"
            >
              <span class="footer__social-icon">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                  <path :d="icons[s.icon]" />
                </svg>
              </span>
              <span class="footer__social-label">{{ s.label }}</span>
              <span v-if="!s.href" class="footer__sr">(bientôt)</span>
            </component>
          </li>
        </ul>
      </div>

      <nav aria-label="Informations légales">
        <h2 class="footer__title label-caps text-primary">Légal</h2>
        <ul class="footer__list footer__list--legal">
          <li v-for="l in legal" :key="l.to">
            <RouterLink :to="l.to" class="footer__link">{{ l.label }}</RouterLink>
          </li>
        </ul>
      </nav>
    </div>

    <div class="footer__bottom">
      <div class="footer__bottom-inner">
        <span>© {{ year }} DinoTeam — Tous droits réservés</span>
        <span class="label-caps">Évoluer fait partie de notre ADN — Roarrrr</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  border-top: 1px solid var(--border);
}
.footer__grid,
.footer__bottom-inner {
  max-width: 80rem;
  margin: 0 auto;
  padding-left: 1.5rem;
  padding-right: 1.5rem;
}
.footer__grid {
  display: grid;
  gap: 1.5rem;
  padding-top: 2.25rem;
  padding-bottom: 2.25rem;
}
.footer__brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.footer__name {
  font-family: var(--font-display);
  font-size: 1.875rem;
  font-weight: 800;
  line-height: 1;
  text-transform: uppercase;
}
.footer__tag {
  max-width: 20rem;
  margin-top: 1rem;
  font-size: 0.875rem;
}
.footer__title {
  margin: 0;
  font-family: var(--font-sans);
  font-weight: 600;
  line-height: 1.55;
}
.footer__list {
  display: grid;
  gap: 0.5rem;
  margin: 1rem 0 0;
  padding: 0;
  list-style: none;
  font-size: 0.875rem;
}
.footer__list--contact {
  gap: 0.75rem;
}
/* Touch screens: 44px-tall tap targets; the row height replaces the list gap */
@media (pointer: coarse) {
  .footer__list,
  .footer__list--contact {
    gap: 0;
  }
  .footer__link {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
  }
}
.footer__link {
  color: var(--muted-foreground);
  transition: color 0.2s;
}
.footer__link:hover {
  color: var(--foreground);
}
.footer__contact {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  overflow-wrap: anywhere;
}
.footer__title--socials {
  margin-top: 1.75rem;
}
.footer__socials {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 0.5rem;
  margin: 1rem 0 0;
  padding: 0;
  list-style: none;
}
/* Round icon with its label underneath */
.footer__social {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.375rem;
  min-width: 3.5rem;
  font-size: 0.75rem;
  color: var(--muted-foreground);
  transition: color 0.2s;
}
.footer__social-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border: 1px solid var(--border);
  border-radius: 50%;
  transition: border-color 0.2s;
}
a.footer__social:hover {
  color: var(--primary);
}
a.footer__social:hover .footer__social-icon {
  border-color: var(--primary);
}
.footer__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.footer__social--off {
  opacity: 0.45;
  cursor: default;
}
.footer__bottom {
  border-top: 1px solid var(--border);
}
.footer__bottom-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding-top: 1.25rem;
  padding-bottom: 1.25rem;
  font-size: 0.75rem;
  color: var(--muted-foreground);
}
/* Mobile: legal links in a wrapped inline row */
@media (max-width: 767px) {
  .footer__list--legal {
    display: flex;
    flex-wrap: wrap;
    gap: 0 1.25rem;
    margin-top: 0.25rem;
  }
  .footer__title--socials {
    margin-top: 1rem;
  }
  .footer__socials {
    gap: 0.5rem 0.25rem;
    margin-top: 0.5rem;
  }
}
@media (min-width: 768px) {
  .footer__grid {
    gap: 2.5rem;
    padding-top: 3.5rem;
    padding-bottom: 3.5rem;
    grid-template-columns: 1.4fr 1fr 1fr;
    padding-left: 2rem;
    padding-right: 2rem;
  }
  .footer__bottom-inner {
    padding-left: 2rem;
    padding-right: 2rem;
  }
}
</style>
