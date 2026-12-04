<template>
  <div v-if="totalPages > 1" class="pagination">
    <button :disabled="page === 1" @click="go(1)">«</button>
    <button :disabled="page === 1" @click="go(page - 1)">‹</button>
    <button v-for="p in pages" :key="p" :class="{ active: p === page }" @click="go(p)">{{ p }}</button>
    <button :disabled="page === totalPages" @click="go(page + 1)">›</button>
    <button :disabled="page === totalPages" @click="go(totalPages)">»</button>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  page: { type: Number, required: true },
  totalPages: { type: Number, required: true },
})
const emit = defineEmits(['change'])

const pages = computed(() => {
  const start = Math.max(1, Math.min(props.page - 2, props.totalPages - 4))
  const end = Math.min(props.totalPages, start + 4)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

function go(p) {
  emit('change', p)
}
</script>
