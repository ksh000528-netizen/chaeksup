<template>
  <section class="card ai">
    <div class="card-head">
      <h2>🤖 AI 차트 분석 <span class="lib">GMS · {{ GMS_MODEL }}</span></h2>
      <button class="btn primary" :disabled="loading || !hasGmsKey" @click="run">
        {{ loading ? '분석 중...' : result ? '다시 분석' : '현재 필터로 분석하기' }}
      </button>
    </div>
    <p v-if="!hasGmsKey" class="muted">.env 에 GMS_KEY 를 넣고 개발 서버를 다시 켜면 사용할 수 있어요.</p>
    <p v-else-if="!result && !loading && !error" class="muted">
      원본 10,000건이 아니라 지금 화면의 집계 결과(분류별 평균, 연도별 추이, 상관계수)만 AI 에게 보내요.
    </p>
    <LoadingSpinner v-if="loading" message="AI 가 차트를 읽고 있어요..." />
    <p v-if="error" class="error-text">{{ error }}</p>
    <div v-if="result && !loading" class="result">
      <p class="headline">{{ result.headline }}</p>
      <ol>
        <li v-for="(it, i) in result.insights" :key="i">
          <strong>{{ it.title }}</strong>
          <p>{{ it.detail }}</p>
        </li>
      </ol>
      <p v-if="result.caution" class="caution">⚠️ {{ result.caution }}</p>
      <p class="muted">분석 기준: {{ filterText }}</p>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import { GMS_MODEL, hasGmsKey } from '@/api/gms'
import { analyzeCharts } from '@/api/ai'

const props = defineProps({
  getSummary: { type: Function, required: true },
  filterText: { type: String, default: '' },
})

const loading = ref(false)
const error = ref('')
const result = ref(null)

async function run() {
  loading.value = true
  error.value = ''
  try {
    result.value = await analyzeCharts(props.getSummary())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.ai { border-color: #b2f2bb; background: linear-gradient(180deg, #f4fdf5, #fff 120px); }
.headline { font-size: 17px; font-weight: 700; }
ol { padding-left: 20px; margin: 8px 0; }
li { margin-bottom: 10px; }
li p { margin: 2px 0 0; color: #495057; }
.caution { background: #fff9db; border-radius: 10px; padding: 10px 12px; font-size: 14px; }
</style>
