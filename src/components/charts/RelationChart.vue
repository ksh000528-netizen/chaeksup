<template>
  <div>
    <div class="card-head">
      <h2>지표 간 관계 <span class="lib">ECharts · Scatter</span></h2>
      <ChartActions :title="`${xLabel}-${yLabel} 관계`" :get-image="getImage" @attach="(c) => emit('attach', c)" />
    </div>
    <div class="axis-pick">
      <label>X축
        <select v-model="xKey">
          <option v-for="f in NUMERIC_FIELDS" :key="f.key" :value="f.key" :disabled="f.key === yKey">{{ f.label }}</option>
        </select>
      </label>
      <label>Y축
        <select v-model="yKey">
          <option v-for="f in NUMERIC_FIELDS" :key="f.key" :value="f.key" :disabled="f.key === xKey">{{ f.label }}</option>
        </select>
      </label>
      <span class="corr">상관계수 r = <strong>{{ corr.toFixed(2) }}</strong> ({{ corrText }})</span>
    </div>
    <EChart ref="chart" :option="option" height="380px" />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import EChart from './EChart.vue'
import ChartActions from './ChartActions.vue'
import { colorOf, fmtCompact, groupBy } from '@/utils/format'
import { CATEGORIES, NUMERIC_FIELDS, pearson } from '@/utils/preprocess'

const props = defineProps({ items: { type: Array, required: true } })
const emit = defineEmits(['attach'])

const xKey = ref('reviews')
const yKey = ref('sales')
const chart = ref(null)
const xLabel = computed(() => NUMERIC_FIELDS.find((f) => f.key === xKey.value).label)
const yLabel = computed(() => NUMERIC_FIELDS.find((f) => f.key === yKey.value).label)

const points = computed(() => props.items.filter((it) => it[xKey.value] !== null && it[yKey.value] !== null))

const corr = computed(() => pearson(points.value.map((it) => it[xKey.value]), points.value.map((it) => it[yKey.value])))

const corrText = computed(() => {
  const a = Math.abs(corr.value)
  const dir = corr.value >= 0 ? '양의' : '음의'
  if (a >= 0.7) return `강한 ${dir} 상관`
  if (a >= 0.4) return `뚜렷한 ${dir} 상관`
  if (a >= 0.2) return `약한 ${dir} 상관`
  return '거의 관계 없음'
})

const LOG_FIELDS = ['sales', 'reviews']

const option = computed(() => {
  const g = groupBy(points.value, (it) => it.category)
  const axis = (key, label) => ({
    type: LOG_FIELDS.includes(key) ? 'log' : 'value',
    name: label + (LOG_FIELDS.includes(key) ? ' (로그)' : ''),
    nameLocation: 'middle',
    nameGap: 36,
    scale: true,
    axisLabel: { formatter: (v) => fmtCompact(v) },
    splitLine: { lineStyle: { color: '#f1f3f5' } },
  })
  return {
    animation: false,
    legend: { type: 'scroll', top: 0 },
    grid: { left: 70, right: 24, top: 40, bottom: 50 },
    tooltip: {
      trigger: 'item',
      formatter: (p) => `<b>${p.data[2]}</b><br/>${p.seriesName}<br/>${xLabel.value}: ${fmtCompact(p.data[0])}<br/>${yLabel.value}: ${fmtCompact(p.data[1])}`,
    },
    xAxis: axis(xKey.value, xLabel.value),
    yAxis: axis(yKey.value, yLabel.value),
    dataZoom: [{ type: 'inside', xAxisIndex: 0 }, { type: 'inside', yAxisIndex: 0 }],
    series: CATEGORIES.filter((c) => g.has(c)).map((name) => ({
      name,
      type: 'scatter',
      large: true,
      largeThreshold: 1500,
      symbolSize: 5,
      itemStyle: { color: colorOf(name), opacity: 0.55 },
      data: g.get(name).map((it) => [it[xKey.value], it[yKey.value], it.title]),
    })),
  }
})

function getImage() {
  return chart.value?.chart?.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#fff' })
}
defineExpose({ getImage, corr, xLabel, yLabel })
</script>

<style scoped>
.axis-pick { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 8px; font-size: 14px; }
.axis-pick label { display: flex; align-items: center; gap: 6px; }
.axis-pick select { padding: 5px 8px; }
.corr { margin-left: auto; color: #495057; }
</style>
