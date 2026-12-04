<template>
  <section class="card">
    <div class="card-head">
      <h2>🔥 판매량 TOP 10</h2>
      <div class="chips">
        <button v-for="m in modes" :key="m.key" class="chip" :class="{ active: mode === m.key }" @click="mode = m.key">{{ m.label }}</button>
      </div>
    </div>
    <div class="rail">
      <RouterLink v-for="(item, i) in top" :key="item.id" :to="{ name: 'ItemDetail', params: { itemId: item.id } }" class="rank-card">
        <span class="rank">{{ i + 1 }}</span>
        <BookCover :item="item" size="sm" />
        <p class="title">{{ item.title }}</p>
        <p class="value">{{ m.format(item) }}</p>
      </RouterLink>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import BookCover from '@/components/items/BookCover.vue'
import { fmtCompact, fmtNumber, fmtRating } from '@/utils/format'

const props = defineProps({ items: { type: Array, required: true } })

const modes = [
  { key: 'sales', label: '판매량', format: (it) => `${fmtCompact(it.sales)}부` },
  { key: 'reviews', label: '리뷰 수', format: (it) => `리뷰 ${fmtNumber(it.reviews)}` },
  { key: 'rating', label: '평점', format: (it) => `⭐ ${fmtRating(it.rating)}` },
]
const mode = ref('sales')
const m = computed(() => modes.find((x) => x.key === mode.value))

const top = computed(() =>
  props.items
    .filter((it) => it[mode.value] !== null)
    .slice()
    .sort((a, b) => b[mode.value] - a[mode.value] || (b.reviews ?? 0) - (a.reviews ?? 0))
    .slice(0, 10),
)
</script>

<style scoped>
.rail { display: grid; grid-auto-flow: column; grid-auto-columns: 130px; gap: 14px; overflow-x: auto; padding-bottom: 6px; }
.rank-card { position: relative; }
.rank {
  position: absolute; top: -6px; left: -6px; z-index: 1; width: 26px; height: 26px; border-radius: 50%;
  background: var(--danger); color: #fff; font-size: 13px; font-weight: 700; display: grid; place-items: center;
}
.title { font-size: 13px; font-weight: 600; margin: 8px 0 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.value { font-size: 12px; color: var(--danger); margin: 0; }
</style>
