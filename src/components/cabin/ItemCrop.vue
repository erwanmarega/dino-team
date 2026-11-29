<script setup>
import { computed } from 'vue'
import { boutiqueInterior } from '../../assets/scenes'
import { cropStyle } from '../../composables/itemFlight'

// Fills its box with the product: the official photo when there is one, otherwise
// the item's rectangle cut out of the interior photo (pure CSS background crop).
const props = defineProps({
  product: { type: Object, required: true },
})

const style = computed(() => cropStyle(props.product, boutiqueInterior.src))
</script>

<template>
  <img v-if="product.photo" class="crop crop--photo" :src="product.photo" alt="" />
  <div v-else class="crop" :style="style"></div>
</template>

<style scoped>
.crop {
  display: block;
  width: 100%;
  height: 100%;
}
.crop--photo {
  object-fit: contain;
}
</style>
