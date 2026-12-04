<template>
  <div>
    <div class="card-head">
      <h2>분류별 비교 <span class="lib">Chart.js · Bar</span></h2>
      <ChartActions :title="`분류별 ${current.label}`" :get-image="getImage" @attach="(c) => emit('attach', c)" />
    </div>
    <div class="chips metric">
      <button v-for="m in METRICS" :key="m.key" class="chip" :class="{ active: metric === m.key }" @click="metric = m.key">{{ m.label }}</button>
    </div>
    <div class="box">
      <Bar ref="bar" :data="data" :options="options" />
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { Bar } from 'vue-chartjs'
import ChartActions from './ChartActions.vue'
import { baseOptions, chartToImage } from './chartjs'
import { avg, colorOf, fmtNumber, groupBy } from '@/utils/format'
import { CATEGORIES } from '@/utils/preprocess'

const props = defineProps({ items: { type: Array, required: true } })
const emit = defineEmits(['attach'])

const METRICS = [
  { key: 'count', label: '도서 수', unit: '권' },
  { key: 'sales', label: '평균 판매량', unit: '부' },
  { key: 'rating', label: '평균 평점', unit: '점' },
  { key: 'price', label: '평균 가격', unit: '원' },
  { key: 'reviews', label: '평균 리뷰 수', unit: '개' },
]
const metric = ref('count')
const current = computed(() => METRICS.find((m) => m.key === metric.value))
const bar = ref(null)

const stats = computed(() => {
  const g = groupBy(props.items, (it) => it.category)
  return CATEGORIES.filter((c) => g.has(c))
    .map((name) => {
      const list = g.get(name)
      const value = metric.value === 'count' ? list.length : avg(list, metric.value)
      return { name, value: metric.value === 'rating' ? Number(value.toFixed(2)) : Math.round(value) }
    })
    .sort((a, b) => b.value - a.value)
})

const data = computed(() => ({
  labels: stats.value.map((s) => s.name),
  datasets: [
    {
      label: current.value.label,
      data: stats.value.map((s) => s.value),
      backgroundColor: stats.value.map((s) => colorOf(s.name)),
      borderRadius: 6,
      maxBarThickness: 48,
    },
  ],
}))

const options = computed(() => {
  const o = baseOptions({ title: `분류별 ${current.value.label}`, yTitle: current.value.unit })
  if (metric.value === 'rating') {
    o.scales.y.beginAtZero = false
    o.scales.y.suggestedMin = 2.5
    o.scales.y.suggestedMax = 4
  }
  o.plugins.tooltip.callbacks = {
    label: (ctx) => ` ${current.value.label}: ${metric.value === 'rating' ? ctx.raw : fmtNumber(ctx.raw)}${current.value.unit}`,
  }
  return o
})

function getImage() {
  return chartToImage(bar.value?.chart)
}
defineExpose({ getImage, stats, current })
</script>

<style scoped>
.metric { margin-bottom: 10px; }
.box { height: 340px; }
</style>
