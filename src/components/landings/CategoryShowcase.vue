<template>
  <section class="card">
    <div class="card-head">
      <h2>📂 분류별 추천 도서</h2>
      <RouterLink :to="{ name: 'ItemsList', query: { category: active } }" class="btn sm">{{ active }} 전체 보기 →</RouterLink>
    </div>
    <div class="tiles">
      <button
        v-for="c in categories"
        :key="c.name"
        class="tile"
        :class="{ active: c.name === active }"
        :style="{ '--c': colorOf(c.name) }"
        @click="active = c.name"
      >
        <strong>{{ c.name }}</strong>
        <span>{{ fmtNumber(c.count) }}권</span>
      </button>
    </div>
    <p class="muted">리뷰가 1,000개 이상인 책 중 평점이 높은 순으로 골랐어요.</p>
    <div class="grid cols-5">
      <ItemCard v-for="item in picks" :key="item.id" :item="item" />
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import ItemCard from '@/components/items/ItemCard.vue'
import { colorOf, fmtNumber, groupBy } from '@/utils/format'
import { CATEGORIES } from '@/utils/preprocess'

const props = defineProps({ items: { type: Array, required: true } })

const grouped = computed(() => groupBy(props.items, (it) => it.category))
const categories = computed(() =>
  CATEGORIES.filter((c) => grouped.value.has(c)).map((name) => ({ name, count: grouped.value.get(name).length })),
)
const active = ref('문학')

const picks = computed(() =>
  (grouped.value.get(active.value) ?? [])
    .filter((it) => (it.reviews ?? 0) >= 1000 && it.rating !== null)
    .slice()
    .sort((a, b) => b.rating - a.rating || b.sales - a.sales)
    .slice(0, 5),
)
</script>

<style scoped>
.tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 8px; margin-bottom: 14px; }
.tile {
  border: 1px solid var(--line); border-radius: 12px; background: #fff; padding: 10px; cursor: pointer;
  display: flex; flex-direction: column; align-items: flex-start; font: inherit; border-left: 4px solid var(--c);
}
.tile strong { font-size: 14px; }
.tile span { font-size: 12px; color: var(--sub); }
.tile.active { background: var(--c); color: #fff; }
.tile.active span { color: rgba(255, 255, 255, .85); }
</style>
