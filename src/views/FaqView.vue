<script setup>
import SceneSection from '../components/SceneSection.vue'
import FaqSection from '../components/sections/FaqSection.vue'
import SocialsSection from '../components/sections/SocialsSection.vue'
import ContactSection from '../components/sections/ContactSection.vue'
import { clearing } from '../assets/scenes'

const subnav = [
  { href: '#faq', n: 'I', label: 'Questions fréquentes' },
  { href: '#reseaux', n: 'II', label: 'Réseaux' },
]
</script>

<template>
  <div>
    <SceneSection :image="clearing" alt="Clairière dans la jungle" class="hero">
      <div class="container hero__inner">
        <p class="label-mono text-primary">03 — FAQ &amp; Réseaux · La clairière</p>
        <h1 class="display-title animate-rise">
          <span class="display-title__main">Là où nos chemins</span>
          <span class="display-title__accent">se croisent</span>
        </h1>
        <p class="hero__lede">
          Une question, une idée, envie d'échanger ou de rejoindre l'aventure ? Tu es au bon endroit ! La clairière est un espace ouvert à tous.
        </p>
        <nav class="subnav glass" aria-label="Sections de la page">
          <a v-for="s in subnav" :key="s.href" :href="s.href" class="label-mono">
            <span class="text-primary">{{ s.n }}</span> · {{ s.label }}
          </a>
        </nav>
      </div>
    </SceneSection>

    <div class="faq-page">
      <div class="container faq-page__grid">
        <FaqSection />
        <div class="faq-page__side">
          <SocialsSection />
          <ContactSection />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hero {
  padding-bottom: 1.5rem;
}
.hero__inner {
  padding-top: 8rem;
  padding-bottom: 2.5rem;
}
.hero__lede {
  max-width: 36rem;
  margin: 1.25rem 0 0;
  color: color-mix(in oklab, var(--foreground) 85%, transparent);
  font-size: 1.05rem;
}
.subnav {
  display: flex;
  flex-wrap: wrap;
  width: fit-content;
  max-width: 100%;
  margin-top: 1.75rem;
  gap: 0.25rem;
  padding: 0.25rem;
  border: 1px solid var(--border);
  border-radius: 999px;
}
.subnav a {
  padding: 0.375rem 1rem;
  border-radius: 999px;
  color: var(--muted-foreground);
  transition: background-color 0.2s, color 0.2s;
}
.subnav a:hover {
  background: var(--color-accent);
  color: var(--foreground);
}
.faq-page {
  background: var(--background);
  padding-bottom: 4rem;
}
.faq-page__grid {
  display: grid;
  gap: 2.5rem;
}
.faq-page__side {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
}
@media (min-width: 1024px) {
  .faq-page__grid {
    grid-template-columns: 1.3fr 1fr;
  }
}
</style>
