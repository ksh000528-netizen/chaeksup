<template>
  <div class="chart-actions">
    <button class="btn sm" @click="download">⬇ PNG 저장</button>
    <button class="btn sm" @click="attach">📎 첨부함에 담기</button>
  </div>
</template>

<script setup>
import { downloadDataUrl } from '@/utils/format'

const props = defineProps({
  title: { type: String, required: true },
  getImage: { type: Function, required: true },
})
const emit = defineEmits(['attach'])

function download() {
  const image = props.getImage()
  if (image) downloadDataUrl(image, `${props.title.replace(/\s+/g, '_')}.png`)
}

function attach() {
  const image = props.getImage()
  if (!image) return
  emit('attach', { title: props.title, image })
}
</script>

<style scoped>
.chart-actions { display: flex; gap: 6px; }
</style>
