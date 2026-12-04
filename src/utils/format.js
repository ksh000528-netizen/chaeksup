const nf = new Intl.NumberFormat('ko-KR')
export const fmtNumber = (n) => (n === null || n === undefined ? '-' : nf.format(Math.round(n)))
export const fmtDate = (iso) => new Date(iso).toLocaleString('ko-KR')
export const fmtDay = (iso) => new Date(iso).toLocaleDateString('ko-KR')
export const fmtWon = (n) => (n === null || n === undefined ? '-' : `${nf.format(Math.round(n))}원`)
export const fmtRating = (n) => (n === null || n === undefined ? '-' : n.toFixed(1))

export function fmtCompact(n) {
  if (n === null || n === undefined) return '-'
  if (n >= 10000) return `${(n / 10000).toFixed(n >= 100000 ? 0 : 1)}만`
  return nf.format(Math.round(n))
}

export const CATEGORY_COLORS = {
  문학: '#e8590c',
  에세이: '#f59f00',
  인문: '#7048e8',
  과학: '#1c7ed6',
  자기계발: '#2f9e44',
  환경: '#0ca678',
  '사회·경제': '#c2255c',
  IT: '#3b5bdb',
  '예술·생활': '#e64980',
  '아동·청소년': '#74b816',
  기타: '#868e96',
}

export const colorOf = (category) => CATEGORY_COLORS[category] ?? CATEGORY_COLORS['기타']

export function withAlpha(hex, alpha) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}

export const avg = (list, key) => {
  const values = list.map((it) => it[key]).filter((v) => v !== null && v !== undefined)
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null
}

export function groupBy(list, keyFn) {
  const map = new Map()
  list.forEach((it) => {
    const k = keyFn(it)
    if (!map.has(k)) map.set(k, [])
    map.get(k).push(it)
  })
  return map
}

export function percentileOf(list, key, value) {
  const values = list.map((it) => it[key]).filter((v) => v !== null)
  if (!values.length || value === null) return null
  const below = values.filter((v) => v < value).length
  const same = values.filter((v) => v === value).length
  return Math.round(((below + same / 2) / values.length) * 100)
}

export function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  a.click()
}
