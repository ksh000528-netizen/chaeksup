<template>
  <section class="card">
    <div class="card-head">
      <h2>💱 해외 가격으로 보면? <span class="lib">ExchangeRate-API</span></h2>
      <button class="btn sm" :disabled="loading" @click="load(true)">새로고침</button>
    </div>
    <p v-if="loading" class="muted">환율 불러오는 중...</p>
    <p v-else-if="error" class="error-text">{{ error }}</p>
    <template v-else-if="rates">
      <div class="rates">
        <div v-for="c in converted" :key="c.code" class="rate">
          <span class="code">{{ c.code }}</span>
          <strong>{{ c.symbol }}{{ c.value }}</strong>
          <span class="muted">{{ c.label }}</span>
        </div>
      </div>
      <p class="muted">정가 {{ fmtWon(price) }} 기준 · 환율 기준 시각 {{ updatedAt }}</p>
    </template>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { CURRENCIES, getKrwRates } from '@/api/exchange'
import { fmtWon } from '@/utils/format'

const props = defineProps({ price: { type: Number, default: null } })

const rates = ref(null)
const updatedAt = ref('')
const loading = ref(false)
const error = ref('')

async function load(force = false) {
  loading.value = true
  error.value = ''
  try {
    if (force) sessionStorage.removeItem('11-pjt.krw-rates')
    const data = await getKrwRates()
    rates.value = data.rates
    updatedAt.value = new Date(data.updatedAt).toLocaleString('ko-KR')
  } catch (e) {
    error.value = `환율을 불러오지 못했어요: ${e.message}`
  } finally {
    loading.value = false
  }
}
onMounted(() => load())

const converted = computed(() =>
  CURRENCIES.map((c) => {
    const v = (props.price ?? 0) * (rates.value?.[c.code] ?? 0)
    return { ...c, value: v.toLocaleString('en-US', { maximumFractionDigits: c.code === 'JPY' ? 0 : 2, minimumFractionDigits: c.code === 'JPY' ? 0 : 2 }) }
  }),
)
</script>

<style scoped>
.rates { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 10px; }
.rate { border: 1px solid var(--line); border-radius: 12px; padding: 12px; display: flex; flex-direction: column; }
.code { font-size: 12px; font-weight: 700; color: var(--point-dark); }
.rate strong { font-size: 18px; }
@media (max-width: 720px) { .rates { grid-template-columns: repeat(2, 1fr); } }
</style>
