<script setup>
// Kicker + big display title + optional description (default slot).
defineProps({
  kicker: { type: String, default: '' },
  title: { type: String, default: '' },
})
</script>

<template>
  <div class="heading">
    <p v-if="kicker" class="label-caps text-primary">{{ kicker }}</p>
    <h2 class="heading__title"><slot name="title">{{ title }}</slot></h2>
    <div v-if="$slots.default" class="heading__text text-muted"><slot /></div>
  </div>
</template>

<style scoped>
.heading {
  max-width: 42rem;
}
.heading__title {
  margin-top: 0.75rem;
  font-size: clamp(1.875rem, 7vw, 2.5rem);
  font-weight: 900;
}
.heading__text {
  margin-top: 1rem;
}
@media (min-width: 768px) {
  .heading__title {
    font-size: 2.75rem;
  }
}
</style>
