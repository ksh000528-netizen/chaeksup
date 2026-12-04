<template>
  <div class="cover" :class="size" :style="style">
    <span class="cat">{{ item.category }}</span>
    <strong class="title">{{ item.title }}</strong>
    <span class="author">{{ item.author }}</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { colorOf } from '@/utils/format'

const props = defineProps({
  item: { type: Object, required: true },
  size: { type: String, default: 'md' },
})

const style = computed(() => {
  const base = colorOf(props.item.category)
  const angle = (Number(props.item.id) * 37) % 360
  return { background: `linear-gradient(${angle}deg, ${base}, ${base}cc 55%, #212529)` }
})
</script>

<style scoped>
.cover {
  position: relative; aspect-ratio: 3 / 4; border-radius: 6px 10px 10px 6px; color: #fff;
  padding: 14px 12px; display: flex; flex-direction: column; overflow: hidden;
  box-shadow: inset 6px 0 0 rgba(0, 0, 0, .18), 0 4px 10px rgba(0, 0, 0, .12);
}
.cat { font-size: 11px; opacity: .85; letter-spacing: .5px; }
.title { margin-top: auto; font-size: 16px; line-height: 1.3; word-break: keep-all; }
.author { font-size: 11px; opacity: .8; margin-top: 6px; }
.cover.sm { padding: 10px 8px; }
.cover.sm .title { font-size: 13px; }
.cover.lg .title { font-size: 22px; }
.cover.lg .author { font-size: 13px; }
</style>
