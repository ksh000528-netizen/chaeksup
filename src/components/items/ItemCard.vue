<template>
  <component :is="link ? RouterLink : 'div'" v-bind="link ? { to: { name: 'ItemDetail', params: { itemId: item.id } } } : {}" class="item-card" :class="{ horizontal }">
    <BookCover :item="item" :size="horizontal ? 'sm' : 'md'" class="thumb" />
    <div class="body">
      <span class="badge" :style="{ background: soft, color }">{{ item.genre }}</span>
      <h3 class="title">{{ item.title }}</h3>
      <p class="meta">{{ item.author }} · {{ item.publisher }}{{ item.year ? ` · ${item.year}` : '' }}</p>
      <div class="stats">
        <span>⭐ {{ fmtRating(item.rating) }}</span>
        <span>📦 {{ fmtCompact(item.sales) }}부</span>
        <span>💬 {{ fmtNumber(item.reviews) }}</span>
      </div>
      <p v-if="horizontal" class="price">{{ fmtWon(item.price) }}</p>
    </div>
  </component>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import BookCover from './BookCover.vue'
import { colorOf, fmtCompact, fmtNumber, fmtRating, fmtWon, withAlpha } from '@/utils/format'

const props = defineProps({
  item: { type: Object, required: true },
  link: { type: Boolean, default: true },
  horizontal: { type: Boolean, default: false },
})

const color = computed(() => colorOf(props.item.category))
const soft = computed(() => withAlpha(color.value, 0.12))
</script>

<style scoped>
.item-card {
  display: flex; flex-direction: column; background: #fff; border: 1px solid var(--line);
  border-radius: var(--radius); padding: 12px; transition: transform .15s, box-shadow .15s; height: 100%;
}
a.item-card:hover { transform: translateY(-3px); box-shadow: var(--shadow); }
.body { padding: 10px 2px 2px; display: flex; flex-direction: column; gap: 4px; }
.title { font-size: 15px; margin: 4px 0 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.meta { font-size: 12px; color: var(--sub); margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.stats { display: flex; gap: 10px; font-size: 12px; color: #495057; margin-top: 4px; }
.badge { align-self: flex-start; }
.price { font-weight: 700; margin: 4px 0 0; }

.item-card.horizontal { flex-direction: row; gap: 16px; align-items: center; }
.item-card.horizontal .thumb { width: 96px; flex-shrink: 0; }
.item-card.horizontal .body { padding: 0; min-width: 0; }
</style>
