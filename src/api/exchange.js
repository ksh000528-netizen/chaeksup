import axios from 'axios'

const CACHE_KEY = '11-pjt.krw-rates'

export const CURRENCIES = [
  { code: 'USD', label: '미국 달러', symbol: '$' },
  { code: 'JPY', label: '일본 엔', symbol: '¥' },
  { code: 'EUR', label: '유로', symbol: '€' },
  { code: 'CNY', label: '중국 위안', symbol: '¥' },
  { code: 'GBP', label: '영국 파운드', symbol: '£' },
]

export async function getKrwRates() {
  const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? 'null')
  if (cached) return cached
  const { data } = await axios.get('https://open.er-api.com/v6/latest/KRW', { timeout: 10000 })
  if (data.result !== 'success') throw new Error('환율 정보를 받지 못했어요.')
  const result = { rates: data.rates, updatedAt: data.time_last_update_utc }
  sessionStorage.setItem(CACHE_KEY, JSON.stringify(result))
  return result
}
