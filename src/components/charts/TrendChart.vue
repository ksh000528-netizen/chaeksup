<template>
  <div>
    <div class="card-head">
      <h2>출간연도별 추이 <span class="lib">ECharts · Bar + Line</span></h2>
      <ChartActions :title="`출간연도별 도서 수와 ${current.label}`" :get-image="getImage" @attach="(c) => emit('attach', c)" />
    </div>
    <div class="chips metric">
      <button v-for="m in METRICS" :key="m.key" class="chip" :class="{ active: metric === m.key }" @click="metric = m.key">{{ m.label }}</button>
    </div>
    <EChart ref="chart" :option="option" height="360px" />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import EChart from './EChart.vue'
import ChartActions from './ChartActions.vue'
import { avg, fmtCompact, groupBy } from '@/utils/format'

const props = defineProps({ items: { type: Array, required: true } })
const emit = defineEmits(['attach'])

const METRICS = [
  { key: 'sales', label: '평균 판매량' },
  { key: 'rating', label: '평균 평점' },
  { key: 'price', label: '평균 가격' },
]
const metric = ref('sales')
const current = computed(() => METRICS.find((m) => m.key === metric.value))
const chart = ref(null)

const series = computed(() => {
  const withYear = props.items.filter((it) => it.year !== null)
  const g = groupBy(withYear, (it) => it.year)
  const years = [...g.keys()].sort((a, b) => a - b)
  return {
    years,
    counts: years.map((y) => g.get(y).length),
    values: years.map((y) => {
      const v = avg(g.get(y), metric.value)
      return metric.value === 'rating' ? Number(v.toFixed(2)) : Math.round(v)
    }),
  }
})

const option = computed(() => ({
  legend: { top: 0 },
  grid: { left: 60, right: 70, top: 40, bottom: 60 },
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
  xAxis: { type: 'category', data: series.value.years },
  yAxis: [
    { type: 'value', name: '도서 수', splitLine: { lineStyle: { color: '#f1f3f5' } } },
    {
      type: 'value',
      name: current.value.label,
      scale: metric.value === 'rating',
      splitLine: { show: false },
      axisLabel: { formatter: (v) => (metric.value === 'rating' ? v.toFixed(1) : fmtCompact(v)) },
    },
  ],
  dataZoom: [{ type: 'slider', height: 18, bottom: 8 }, { type: 'inside' }],
  series: [
    { name: '도서 수', type: 'bar', data: series.value.counts, itemStyle: { color: '#a5d8ff', borderRadius: [4, 4, 0, 0] } },
    {
      name: current.value.label,
      type: 'line',
      yAxisIndex: 1,
      smooth: true,
      symbolSize: 6,
      data: series.value.values,
      itemStyle: { color: '#e8590c' },
      lineStyle: { width: 2.5 },
    },
  ],
}))

function getImage() {
  return chart.value?.chart?.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#fff' })
}
defineExpose({ getImage, series, current })
</script>

<style scoped>
.metric { margin-bottom: 6px; }
</style>
