<template>
  <div>
    <div class="card-head">
      <h2>분류 평균과 비교 <span class="lib">Chart.js</span></h2>
    </div>
    <div class="box"><Bar :data="data" :options="options" /></div>
    <p class="muted">100 = {{ item.category }} 분류 평균. 100보다 크면 평균보다 높다는 뜻이에요.</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import { baseOptions } from './chartjs'
import { avg, colorOf, fmtNumber } from '@/utils/format'
import { NUMERIC_FIELDS } from '@/utils/preprocess'

const props = defineProps({
  item: { type: Object, required: true },
  peers: { type: Array, required: true },
})

const rows = computed(() =>
  NUMERIC_FIELDS.map(({ key, label }) => {
    const mean = avg(props.peers, key)
    const mine = props.item[key]
    const fmt = (v) => (key === 'rating' ? (v ?? 0).toFixed(1) : fmtNumber(v))
    return { label, mean, mine, fmt, index: mean && mine !== null ? Math.round((mine / mean) * 100) : 0 }
  }),
)

const data = computed(() => ({
  labels: rows.value.map((r) => r.label),
  datasets: [
    {
      label: '분류 평균 대비',
      data: rows.value.map((r) => r.index),
      backgroundColor: rows.value.map((r) => (r.index >= 100 ? colorOf(props.item.category) : '#adb5bd')),
      borderRadius: 6,
    },
  ],
}))

const options = computed(() => {
  const o = baseOptions({ indexAxis: 'y' })
  o.scales.x = { beginAtZero: true, grid: { color: '#f1f3f5' } }
  o.scales.y = { grid: { display: false } }
  o.plugins.tooltip.callbacks = {
    label: (ctx) => {
      const r = rows.value[ctx.dataIndex]
      return ` ${ctx.raw} (이 책 ${r.fmt(r.mine)} / 평균 ${r.fmt(r.mean)})`
    },
  }
  return o
})
</script>

<style scoped>
.box { height: 260px; }
</style>
