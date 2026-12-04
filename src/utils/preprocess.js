export const CURRENT_YEAR = 2026

export const NUMERIC_FIELDS = [
  { key: 'rating', label: '평점' },
  { key: 'price', label: '가격' },
  { key: 'sales', label: '판매량' },
  { key: 'reviews', label: '리뷰 수' },
]

const GENRE_ALIAS = {
  인문: '인문학',
  심리: '심리학',
  '판타지 소설': '판타지소설',
  판타지: '판타지소설',
  SF: 'SF 소설',
  '미스터리 소설': '미스터리',
  아동문학: '아동',
  동화: '아동',
  경영: '경제',
  '고전 소설': '고전',
  저널리즘: '언론',
}

const CATEGORY_OF_GENRE = {
  소설: '문학',
  'SF 소설': '문학',
  판타지소설: '문학',
  미스터리: '문학',
  시: '문학',
  고전: '문학',
  '역사 소설': '문학',
  '장르 소설': '문학',
  세계문학: '문학',
  공포: '문학',
  로맨스: '문학',
  스릴러: '문학',
  에세이: '에세이',
  자서전: '에세이',
  자기계발: '자기계발',
  재테크: '자기계발',
  인문학: '인문',
  철학: '인문',
  역사: '인문',
  심리학: '인문',
  언어학: '인문',
  종교: '인문',
  과학: '과학',
  물리학: '과학',
  천문학: '과학',
  수학: '과학',
  생물학: '과학',
  통계학: '과학',
  환경: '환경',
  사회: '사회·경제',
  사회과학: '사회·경제',
  사회학: '사회·경제',
  정치: '사회·경제',
  언론: '사회·경제',
  경제: '사회·경제',
  교육: '사회·경제',
  IT: 'IT',
  '데이터 과학': 'IT',
  코딩: 'IT',
  기술: 'IT',
  예술: '예술·생활',
  요리: '예술·생활',
  여행: '예술·생활',
  스포츠: '예술·생활',
  생활: '예술·생활',
  문화: '예술·생활',
  반려동물: '예술·생활',
  아동: '아동·청소년',
  청소년: '아동·청소년',
}

export const CATEGORIES = [
  '문학',
  '에세이',
  '인문',
  '과학',
  '자기계발',
  '환경',
  '사회·경제',
  'IT',
  '예술·생활',
  '아동·청소년',
  '기타',
]

let brokenLines = 0

export function parseJsonl(text) {
  const rows = []
  brokenLines = 0
  text.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim()
    if (!trimmed) return
    try {
      rows.push(JSON.parse(trimmed))
    } catch {
      brokenLines += 1
    }
  })
  return rows
}

function toNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const n = Number(String(value).replace(/,/g, ''))
  return Number.isFinite(n) ? n : null
}

function cleanText(value, fallback) {
  const s = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
  return s || fallback
}

export function normalizeGenre(raw) {
  const s = cleanText(raw, '')
  if (!s) return []
  const list = s
    .split(/[,/]/)
    .map((g) => g.trim())
    .filter(Boolean)
    .map((g) => GENRE_ALIAS[g] ?? g)
  return [...new Set(list)]
}

export function categoryOf(genre) {
  return CATEGORY_OF_GENRE[genre] ?? '기타'
}

export function quantile(sorted, q) {
  if (!sorted.length) return 0
  const pos = (sorted.length - 1) * q
  const base = Math.floor(pos)
  const rest = pos - base
  return sorted[base + 1] !== undefined ? sorted[base] + rest * (sorted[base + 1] - sorted[base]) : sorted[base]
}

export function iqrFence(values) {
  const sorted = values.filter((v) => v !== null).sort((a, b) => a - b)
  const q1 = quantile(sorted, 0.25)
  const q3 = quantile(sorted, 0.75)
  const iqr = q3 - q1
  return { q1, q3, iqr, lower: q1 - 1.5 * iqr, upper: q3 + 1.5 * iqr }
}

export function preprocess(rows) {
  const items = rows.map((row, i) => {
    const genres = normalizeGenre(row.genre)
    const mainGenre = genres[0] ?? '미분류'
    const year = toNumber(row.publication_year)
    const rating = toNumber(row.rating)
    const price = toNumber(row.price_krw)
    const sales = toNumber(row.sales_volume)
    const reviews = toNumber(row.number_of_reviews ?? row['number_of_reviews (int)'])

    return {
      id: String(i + 1),
      title: cleanText(row.title, '제목 없음'),
      author: cleanText(row.author, '작자 미상'),
      publisher: cleanText(row.publisher, '출판사 미상'),
      genres,
      genre: mainGenre,
      category: categoryOf(mainGenre),
      year: year && year >= 1900 && year <= CURRENT_YEAR ? year : null,
      rawYear: year,
      rating: rating !== null && rating >= 0 && rating <= 5 ? rating : null,
      price: price !== null && price > 0 ? price : null,
      sales: sales !== null && sales >= 0 ? sales : null,
      reviews: reviews !== null && reviews >= 0 ? reviews : null,
    }
  })

  const salesFence = iqrFence(items.map((it) => it.sales))
  items.forEach((it) => {
    it.salesOutlier = it.sales !== null && it.sales > salesFence.upper
  })
  return items
}

export function pearson(xs, ys) {
  const n = xs.length
  if (!n) return 0
  const mx = xs.reduce((a, b) => a + b, 0) / n
  const my = ys.reduce((a, b) => a + b, 0) / n
  let num = 0
  let dx = 0
  let dy = 0
  for (let i = 0; i < n; i++) {
    num += (xs[i] - mx) * (ys[i] - my)
    dx += (xs[i] - mx) ** 2
    dy += (ys[i] - my) ** 2
  }
  return dx && dy ? num / Math.sqrt(dx * dy) : 0
}

export function inspect(rows, items) {
  const rawFields = ['title', 'author', 'publisher', 'publication_year', 'genre', 'rating', 'price_krw', 'sales_volume', 'number_of_reviews']
  const missing = rawFields.map((field) => {
    const count = rows.filter((r) => r[field] === null || r[field] === undefined || r[field] === '').length
    return { field, count, ratio: rows.length ? count / rows.length : 0 }
  })

  const outliers = NUMERIC_FIELDS.map(({ key, label }) => {
    const fence = iqrFence(items.map((it) => it[key]))
    const count = items.filter((it) => it[key] !== null && (it[key] < fence.lower || it[key] > fence.upper)).length
    return { key, label, ...fence, count }
  })

  const complete = items.filter((it) => NUMERIC_FIELDS.every(({ key }) => it[key] !== null))
  const correlation = NUMERIC_FIELDS.map((a) =>
    NUMERIC_FIELDS.map((b) => pearson(complete.map((it) => it[a.key]), complete.map((it) => it[b.key]))),
  )

  const rawGenres = new Set(rows.map((r) => r.genre))
  const cleanGenres = new Set(items.map((it) => it.genre))

  return {
    total: rows.length,
    broken: brokenLines,
    missing,
    outliers,
    correlation,
    futureYears: items.filter((it) => it.rawYear && it.rawYear > CURRENT_YEAR).length,
    rawGenreCount: rawGenres.size,
    genreCount: cleanGenres.size,
    categoryCount: new Set(items.map((it) => it.category)).size,
  }
}
