<template>
  <div class="landing">
    <HeroSection :stats="stats" />
    <TopItems :items="items" />
    <CategoryShowcase :items="items" />
    <PopularPosts :posts="posts" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import HeroSection from '@/components/landings/HeroSection.vue'
import TopItems from '@/components/landings/TopItems.vue'
import CategoryShowcase from '@/components/landings/CategoryShowcase.vue'
import PopularPosts from '@/components/landings/PopularPosts.vue'
import { avg } from '@/utils/format'

const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})

const stats = computed(() => ({
  total: props.items.length,
  publishers: new Set(props.items.map((it) => it.publisher)).size,
  rating: avg(props.items, 'rating'),
  posts: props.posts.length,
}))
</script>

<style scoped>
.landing { display: flex; flex-direction: column; gap: 20px; }
.landing :deep(.card + .card) { margin-top: 0; }
</style>
