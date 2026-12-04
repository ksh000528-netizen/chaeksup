<template>
  <section class="insights">
    <div class="page-head">
      <div>
        <h1>데이터 인사이트</h1>
        <p class="desc">필터를 바꾸면 아래 모든 차트와 숫자가 같이 바뀌어요.</p>
      </div>
    </div>

    <div class="card filters">
      <div class="row">
        <span class="label">분류</span>
        <div class="chips">
          <button class="chip" :class="{ active: !selected.length }" @click="selected = []">전체</button>
          <button
            v-for="c in categoryList"
            :key="c"
            class="chip"
            :class="{ active: selected.includes(c) }"
            :style="selected.includes(c) ? { background: colorOf(c), borderColor: colorOf(c) } : {}"
            @click="toggle(c)"
          >{{ c }}</button>
        </div>
      </div>
      <div class="row">
        <span class="label">출간연도</span>
        <select v-model.number="yearFrom">
          <option v-for="y in years" :key="y" :value="y" :disabled="y > yearTo">{{ y }}</option>
        </select>
        ~
        <select v-model.number="yearTo">
          <option v-for="y in years" :key="y" :value="y" :disabled="y < yearFrom">{{ y }}</option>
        </select>
        <span class="label gap">가격</span>
        <select v-model.number="priceMin">
          <option v-for="p in PRICES" :key="p" :value="p" :disabled="p > priceMax">{{ fmtWon(p) }}</option>
        </select>
        ~
        <select v-model.number="priceMax">
          <option v-for="p in PRICES" :key="p" :value="p" :disabled="p < priceMin">{{ fmtWon(p) }}</option>
        </select>
      </div>
      <div class="row">
        <span class="label">최소 평점</span>
        <input v-model.number="ratingMin" type="range" min="2.5" max="5" step="0.1" />
        <strong class="rating">⭐ {{ ratingMin.toFixed(1) }} 이상</strong>
        <label class="check gap"><input v-model="excludeOutlier" type="checkbox" /> 판매량 이상치(IQR) 빼고 보기</label>
        <button class="btn sm reset" @click="reset">필터 초기화</button>
      </div>
    </div>

    <div class="grid cols-4 kpis">
      <div class="kpi"><div class="label">도서 수</div><div class="value">{{ fmtNumber(filtered.length) }}<small>권</small></div></div>
      <div class="kpi"><div class="label">평균 판매량</div><div class="value">{{ fmtNumber(kpi.sales) }}<small>부</small></div></div>
      <div class="kpi"><div class="label">평균 평점</div><div class="value">⭐ {{ fmtRating(kpi.rating) }}</div></div>
      <div class="kpi"><div class="label">평균 가격</div><div class="value">{{ fmtWon(kpi.price) }}</div></div>
    </div>

    <p v-if="!filtered.length" class="card empty">조건에 맞는 도서가 없어요. 필터를 넓혀 보세요.</p>
    <template v-else>
      <div class="card"><CategoryCompareChart :items="filtered" @attach="attach" /></div>
      <div class="grid cols-2 pair">
        <div class="card"><RelationChart :items="filtered" @attach="attach" /></div>
        <div class="card"><TrendChart :items="filtered" @attach="attach" /></div>
      </div>
      <AiInsightPanel :get-summary="summary" :filter-text="filterText" />
    </template>

    <section class="card">
      <div class="card-head">
        <h2>📎 차트 첨부함 <span class="lib">{{ charts.length }} / 6</span></h2>
        <span class="muted">담아 둔 차트는 게시글 쓸 때 골라서 붙일 수 있어요.</span>
      </div>
      <p v-if="!charts.length" class="muted">차트 오른쪽 위의 "첨부함에 담기"를 눌러 보세요.</p>
      <div v-else class="box-list">
        <figure v-for="c in charts" :key="c.id">
          <img :src="c.image" :alt="c.title" />
          <figcaption>
            <span>{{ c.title }}</span>
            <button class="btn sm danger" @click="emit('remove-chart', c.id)">삭제</button>
          </figcaption>
        </figure>
      </div>
    </section>

    <DataQualityPanel v-if="report" :report="report" />

    <transition name="fade">
      <div v-if="toast" class="toast">{{ toast }}</div>
    </transition>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import CategoryCompareChart from '@/components/charts/CategoryCompareChart.vue'
import RelationChart from '@/components/charts/RelationChart.vue'
import TrendChart from '@/components/charts/TrendChart.vue'
import AiInsightPanel from '@/components/insights/AiInsightPanel.vue'
import DataQualityPanel from '@/components/insights/DataQualityPanel.vue'
import { avg, colorOf, fmtNumber, fmtRating, fmtWon, groupBy } from '@/utils/format'
import { CATEGORIES, pearson } from '@/utils/preprocess'

const props = defineProps({
  items: { type: Array, required: true },
  report: { type: Object, default: null },
  charts: { type: Array, required: true },
})
const emit = defineEmits(['save-chart', 'remove-chart'])

const PRICES = [0, 10000, 12000, 14000, 16000, 18000, 20000, 25000, 30000]
const categoryList = computed(() => CATEGORIES.filter((c) => props.items.some((it) => it.category === c)))
const years = computed(() => {
  const ys = props.items.map((it) => it.year).filter(Boolean)
  const min = Math.min(...ys)
  const max = Math.max(...ys)
  return Array.from({ length: max - min + 1 }, (_, i) => min + i)
})

const selected = ref([])
const yearFrom = ref(years.value[0])
const yearTo = ref(years.value.at(-1))
const priceMin = ref(0)
const priceMax = ref(30000)
const ratingMin = ref(2.5)
const excludeOutlier = ref(false)

function toggle(c) {
  selected.value = selected.value.includes(c) ? selected.value.filter((x) => x !== c) : [...selected.value, c]
}

function reset() {
  selected.value = []
  yearFrom.value = years.value[0]
  yearTo.value = years.value.at(-1)
  priceMin.value = 0
  priceMax.value = 30000
  ratingMin.value = 2.5
  excludeOutlier.value = false
}

const filtered = computed(() =>
  props.items.filter(
    (it) =>
      (!selected.value.length || selected.value.includes(it.category)) &&
      it.year !== null &&
      it.year >= yearFrom.value &&
      it.year <= yearTo.value &&
      it.price >= priceMin.value &&
      it.price <= priceMax.value &&
      it.rating >= ratingMin.value - 1e-9 &&
      (!excludeOutlier.value || !it.salesOutlier),
  ),
)

const kpi = computed(() => ({
  sales: avg(filtered.value, 'sales'),
  rating: avg(filtered.value, 'rating'),
  price: avg(filtered.value, 'price'),
}))

const filterText = computed(() =>
  [
    selected.value.length ? selected.value.join('·') : '전체 분류',
    `${yearFrom.value}~${yearTo.value}년`,
    `${fmtWon(priceMin.value)}~${fmtWon(priceMax.value)}`,
    `평점 ${ratingMin.value.toFixed(1)} 이상`,
    excludeOutlier.value ? '이상치 제외' : '',
  ]
    .filter(Boolean)
    .join(' / '),
)

function summary() {
  const round = (v, d = 0) => Number((v ?? 0).toFixed(d))
  const byCategory = [...groupBy(filtered.value, (it) => it.category).entries()].map(([name, list]) => ({
    분류: name,
    도서수: list.length,
    평균판매량: round(avg(list, 'sales')),
    평균평점: round(avg(list, 'rating'), 2),
    평균가격: round(avg(list, 'price')),
    평균리뷰수: round(avg(list, 'reviews')),
  }))
  const byYear = [...groupBy(filtered.value, (it) => it.year).entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([year, list]) => ({ 연도: year, 도서수: list.length, 평균판매량: round(avg(list, 'sales')) }))
  const r = (a, b) => round(pearson(filtered.value.map((it) => it[a]), filtered.value.map((it) => it[b])), 2)
  return {
    필터: filterText.value,
    전체도서수: filtered.value.length,
    평균: { 판매량: round(kpi.value.sales), 평점: round(kpi.value.rating, 2), 가격: round(kpi.value.price) },
    분류별: byCategory,
    연도별: byYear,
    상관계수: { '리뷰수-판매량': r('reviews', 'sales'), '평점-판매량': r('rating', 'sales'), '가격-판매량': r('price', 'sales'), '평점-리뷰수': r('rating', 'reviews') },
  }
}

const toast = ref('')
let timer
function attach(chart) {
  emit('save-chart', { ...chart, title: `${chart.title} (${filterText.value})` })
  toast.value = '📎 첨부함에 담았어요. 게시글 쓸 때 골라 붙일 수 있어요!'
  clearTimeout(timer)
  timer = setTimeout(() => (toast.value = ''), 2200)
}
</script>

<style scoped>
.filters { display: flex; flex-direction: column; gap: 12px; position: sticky; top: 68px; z-index: 5; }
.row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 14px; }
.label { font-weight: 700; font-size: 13px; color: #495057; min-width: 64px; }
.label.gap, .check.gap { margin-left: 20px; }
.row select { padding: 6px 10px; }
.rating { min-width: 100px; }
.check { display: flex; align-items: center; gap: 6px; cursor: pointer; }
.reset { margin-left: auto; }
.kpis { margin: 16px 0; }
.kpi small { font-size: 14px; font-weight: 500; margin-left: 2px; color: var(--sub); }
.pair { margin: 16px 0; }
.pair .card + .card { margin-top: 0; }
.insights > .card { margin-top: 16px; }
.box-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
figure { margin: 0; border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
figure img { aspect-ratio: 16 / 9; object-fit: contain; width: 100%; background: #fff; }
figcaption { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 8px 10px; font-size: 12px; border-top: 1px solid var(--line); }
.toast { position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%); background: #212529; color: #fff; padding: 12px 20px; border-radius: 999px; font-size: 14px; z-index: 60; }
.fade-enter-active, .fade-leave-active { transition: opacity .25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
@media (max-width: 860px) { .box-list { grid-template-columns: 1fr 1fr; } .filters { position: static; } }
</style>
