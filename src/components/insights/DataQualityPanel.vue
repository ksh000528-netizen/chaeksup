<template>
  <section class="card">
    <div class="card-head">
      <h2>🧹 데이터 구조 분석 · 전처리 점검</h2>
      <button class="btn sm" @click="open = !open">{{ open ? '접기' : '펼치기' }}</button>
    </div>
    <div v-if="open" class="grid cols-2">
      <div>
        <h3>필드 역할</h3>
        <table>
          <thead><tr><th>역할</th><th>필드</th><th>사용처</th></tr></thead>
          <tbody>
            <tr><td><span class="role id">식별</span></td><td>title, author, publisher</td><td>카드 제목, 검색</td></tr>
            <tr><td><span class="role cat">분류</span></td><td>genre → 대분류(category)</td><td>필터, 분류별 비교</td></tr>
            <tr><td><span class="role time">시간</span></td><td>publication_year</td><td>연도별 추이, 기간 필터</td></tr>
            <tr><td><span class="role num">지표</span></td><td>rating, price_krw, sales_volume, number_of_reviews</td><td>평균 비교, 관계, 순위</td></tr>
          </tbody>
        </table>

        <h3>결측값 · 정리 결과</h3>
        <table>
          <thead><tr><th>필드</th><th>결측</th><th>비율</th></tr></thead>
          <tbody>
            <tr v-for="m in report.missing" :key="m.field"><td>{{ m.field }}</td><td>{{ m.count }}</td><td>{{ (m.ratio * 100).toFixed(1) }}%</td></tr>
          </tbody>
        </table>
        <ul class="notes">
          <li>깨진 JSON 줄: <strong>{{ report.broken }}</strong>줄 (건너뜀)</li>
          <li>미래 출간연도(> 2026): <strong>{{ report.futureYears }}</strong>권 → 연도만 결측 처리</li>
          <li>장르 표기 {{ report.rawGenreCount }}종 → 대표 장르 {{ report.genreCount }}종 → 대분류 {{ report.categoryCount }}개</li>
        </ul>
      </div>
      <div>
        <h3>IQR 이상치 (Q1 − 1.5·IQR ~ Q3 + 1.5·IQR 밖)</h3>
        <table>
          <thead><tr><th>지표</th><th>Q1</th><th>Q3</th><th>상한</th><th>이상치</th></tr></thead>
          <tbody>
            <tr v-for="o in report.outliers" :key="o.key">
              <td>{{ o.label }}</td><td>{{ fmt(o.q1) }}</td><td>{{ fmt(o.q3) }}</td><td>{{ fmt(o.upper) }}</td><td>{{ o.count }}</td>
            </tr>
          </tbody>
        </table>
        <h3>수치 필드 상관관계 <span class="muted">ECharts · Heatmap</span></h3>
        <EChart :option="heatmap" height="280px" />
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import EChart from '@/components/charts/EChart.vue'
import { fmtNumber } from '@/utils/format'
import { NUMERIC_FIELDS } from '@/utils/preprocess'

const props = defineProps({ report: { type: Object, required: true } })
const open = ref(true)

const fmt = (v) => (Math.abs(v) < 10 ? v.toFixed(2) : fmtNumber(v))

const heatmap = computed(() => {
  const labels = NUMERIC_FIELDS.map((f) => f.label)
  const data = []
  props.report.correlation.forEach((row, i) => row.forEach((v, j) => data.push([j, i, Number(v.toFixed(2))])))
  return {
    grid: { left: 70, right: 20, top: 10, bottom: 70 },
    xAxis: { type: 'category', data: labels, splitArea: { show: true } },
    yAxis: { type: 'category', data: labels, splitArea: { show: true } },
    visualMap: { min: -1, max: 1, calculable: true, orient: 'horizontal', left: 'center', bottom: 0, inRange: { color: ['#4dabf7', '#f8f9fa', '#ff6b6b'] } },
    series: [{ type: 'heatmap', data, label: { show: true } }],
  }
})
</script>

<style scoped>
table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 16px; }
th, td { text-align: left; padding: 7px 8px; border-bottom: 1px solid var(--line); }
th { color: var(--sub); font-weight: 600; background: #f8f9fa; }
h3 { margin-top: 4px; }
.notes { font-size: 13px; padding-left: 18px; color: #495057; }
.role { font-size: 12px; padding: 2px 8px; border-radius: 6px; font-weight: 600; }
.role.id { background: #e7f5ff; color: #1971c2; }
.role.cat { background: #fff4e6; color: #e8590c; }
.role.time { background: #f3f0ff; color: #6741d9; }
.role.num { background: #ebfbee; color: #2b8a3e; }
</style>
