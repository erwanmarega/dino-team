<script setup>
import { defineAsyncComponent } from 'vue'
import HatchingSection from '../components/sections/HatchingSection.vue'
import { shopIsOpen } from '../config/site'

// Only fetch the real shop (cabin, 3D viewer…) when it is open
const CollectionSection = defineAsyncComponent(
  () => import('../components/sections/CollectionSection.vue'),
)
</script>

<template>
  <div>
    <CollectionSection v-if="shopIsOpen" />
    <HatchingSection v-else />
  </div>
</template>
