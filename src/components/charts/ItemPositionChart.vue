<template>
  <div>
    <div class="card-head">
      <h2>{{ item.category }} 분류 안에서의 위치 <span class="lib">ECharts</span></h2>
      <div class="chips">
        <button v-for="m in METRICS" :key="m.key" class="chip" :class="{ active: metric === m.key }" @click="metric = m.key">{{ m.label }}</button>
      </div>
    </div>
    <EChart :option="option" height="320px" />
    <p class="muted">
      같은 분류 {{ fmtNumber(peers.length) }}권 중 이 책의 {{ current.label }}은(는) 상위 <strong>{{ topPercent }}%</strong>예요.
    </p>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import EChart from './EChart.vue'
import { colorOf, fmtCompact, fmtNumber, percentileOf } from '@/utils/format'
import { quantile } from '@/utils/preprocess'

const props = defineProps({
  item: { type: Object, required: true },
  peers: { type: Array, required: true },
})

const METRICS = [
  { key: 'sales', label: '판매량', fmt: (v) => fmtCompact(v) },
  { key: 'rating', label: '평점', fmt: (v) => v.toFixed(1) },
  { key: 'reviews', label: '리뷰 수', fmt: (v) => fmtCompact(v) },
  { key: 'price', label: '가격', fmt: (v) => `${fmtCompact(v)}원` },
]
const metric = ref('sales')
const current = computed(() => METRICS.find((m) => m.key === metric.value))

const topPercent = computed(() => {
  const p = percentileOf(props.peers, metric.value, props.item[metric.value])
  return p === null ? '-' : Math.max(1, 100 - p)
})

const bins = computed(() => {
  const values = props.peers.map((it) => it[metric.value]).filter((v) => v !== null).sort((a, b) => a - b)
  const min = values[0]
  const max = Math.max(quantile(values, 0.98), props.item[metric.value] ?? 0)
  const count = 20
  const step = (max - min) / count || 1
  const counts = Array(count).fill(0)
  values.forEach((v) => {
    counts[Math.min(count - 1, Math.floor((v - min) / step))] += 1
  })
  const labels = counts.map((_, i) => current.value.fmt(min + step * i))
  const mine = Math.min(count - 1, Math.floor(((props.item[metric.value] ?? min) - min) / step))
  return { counts, labels, mine }
})

const option = computed(() => {
  const color = colorOf(props.item.category)
  return {
    grid: { left: 50, right: 20, top: 30, bottom: 50 },
    tooltip: { trigger: 'axis', formatter: (p) => `${p[0].name} 이상<br/>${p[0].value}권` },
    xAxis: { type: 'category', data: bins.value.labels, name: current.value.label, nameLocation: 'middle', nameGap: 32, axisLabel: { interval: 3 } },
    yAxis: { type: 'value', name: '도서 수' },
    series: [
      {
        type: 'bar',
        barCategoryGap: '8%',
        data: bins.value.counts.map((v, i) => ({
          value: v,
          itemStyle: { color: i === bins.value.mine ? '#e03131' : color, opacity: i === bins.value.mine ? 1 : 0.45 },
        })),
        markPoint: {
          symbol: 'pin',
          symbolSize: 46,
          itemStyle: { color: '#e03131' },
          label: { formatter: '이 책', fontSize: 11 },
          data: [{ coord: [bins.value.mine, bins.value.counts[bins.value.mine]] }],
        },
      },
    ],
  }
})
</script>
