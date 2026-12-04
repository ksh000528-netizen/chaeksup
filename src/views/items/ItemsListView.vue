<template>
  <section>
    <div class="page-head">
      <div>
        <h1>도서 목록</h1>
        <p class="desc">전체 {{ fmtNumber(items.length) }}권 중 <strong>{{ fmtNumber(filtered.length) }}권</strong></p>
      </div>
      <div class="tools">
        <input v-model.trim="keyword" type="search" placeholder="제목·저자·출판사 검색" class="search" @keyup.enter="applySearch" />
        <button class="btn primary" @click="applySearch">검색</button>
        <select :value="sort" @change="update({ sort: $event.target.value })">
          <option v-for="s in SORTS" :key="s.key" :value="s.key">{{ s.label }}</option>
        </select>
      </div>
    </div>

    <div class="chips filter">
      <button class="chip" :class="{ active: !category }" @click="update({ category: '' })">
        전체<span class="cnt">{{ fmtNumber(items.length) }}</span>
      </button>
      <button v-for="c in categoryCounts" :key="c.name" class="chip" :class="{ active: category === c.name }" @click="update({ category: c.name })">
        {{ c.name }}<span class="cnt">{{ fmtNumber(c.count) }}</span>
      </button>
    </div>

    <div v-if="genreCounts.length > 1" class="chips sub">
      <button class="chip" :class="{ active: !genre }" @click="update({ genre: '' })">{{ category }} 전체</button>
      <button v-for="g in genreCounts" :key="g.name" class="chip" :class="{ active: genre === g.name }" @click="update({ genre: g.name })">
        {{ g.name }}<span class="cnt">{{ g.count }}</span>
      </button>
    </div>

    <p v-if="q" class="searching">
      "<strong>{{ q }}</strong>" 검색 결과 {{ fmtNumber(filtered.length) }}건
      <button class="btn sm" @click="clearSearch">검색 지우기</button>
    </p>

    <p v-if="!paged.length" class="empty">조건에 맞는 도서가 없어요.</p>
    <div v-else class="grid cols-5">
      <ItemCard v-for="item in paged" :key="item.id" :item="item" />
    </div>

    <Pagination :page="page" :total-pages="totalPages" @change="(p) => update({ page: p }, false)" />
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ItemCard from '@/components/items/ItemCard.vue'
import Pagination from '@/components/common/Pagination.vue'
import { fmtNumber, groupBy } from '@/utils/format'
import { CATEGORIES } from '@/utils/preprocess'

const props = defineProps({ items: { type: Array, required: true } })
const route = useRoute()
const router = useRouter()

const PER_PAGE = 30
const SORTS = [
  { key: 'sales', label: '판매량 많은 순', fn: (a, b) => b.sales - a.sales },
  { key: 'rating', label: '평점 높은 순', fn: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.reviews - a.reviews },
  { key: 'reviews', label: '리뷰 많은 순', fn: (a, b) => b.reviews - a.reviews },
  { key: 'recent', label: '최신 출간 순', fn: (a, b) => (b.year ?? 0) - (a.year ?? 0) },
  { key: 'priceLow', label: '가격 낮은 순', fn: (a, b) => (a.price ?? 0) - (b.price ?? 0) },
]

const category = computed(() => route.query.category ?? '')
const genre = computed(() => route.query.genre ?? '')
const q = computed(() => route.query.q ?? '')
const sort = computed(() => route.query.sort ?? 'sales')
const page = computed(() => Math.max(1, Number(route.query.page) || 1))

const keyword = ref(q.value)
watch(q, (v) => (keyword.value = v))

function update(patch, resetPage = true) {
  const query = { ...route.query, ...patch }
  if ('category' in patch) query.genre = ''
  if (resetPage) query.page = 1
  Object.keys(query).forEach((k) => {
    if (query[k] === '' || query[k] === 1 || (k === 'sort' && query[k] === 'sales')) delete query[k]
  })
  router.replace({ name: 'ItemsList', query })
  if (!resetPage) window.scrollTo({ top: 0, behavior: 'smooth' })
}

function applySearch() {
  update({ q: keyword.value })
}

function clearSearch() {
  keyword.value = ''
  update({ q: '' })
}

const categoryCounts = computed(() => {
  const g = groupBy(props.items, (it) => it.category)
  return CATEGORIES.filter((c) => g.has(c)).map((name) => ({ name, count: g.get(name).length }))
})

const inCategory = computed(() => (category.value ? props.items.filter((it) => it.category === category.value) : props.items))

const genreCounts = computed(() => {
  if (!category.value) return []
  const g = groupBy(inCategory.value, (it) => it.genre)
  return [...g.entries()].map(([name, list]) => ({ name, count: list.length })).sort((a, b) => b.count - a.count)
})

const filtered = computed(() => {
  let list = inCategory.value
  if (genre.value) list = list.filter((it) => it.genre === genre.value)
  if (q.value) {
    const word = q.value.toLowerCase()
    list = list.filter((it) => [it.title, it.author, it.publisher].some((s) => s.toLowerCase().includes(word)))
  }
  const sorter = SORTS.find((s) => s.key === sort.value) ?? SORTS[0]
  return list.slice().sort(sorter.fn)
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)))
const paged = computed(() => {
  const p = Math.min(page.value, totalPages.value)
  return filtered.value.slice((p - 1) * PER_PAGE, p * PER_PAGE)
})
</script>

<style scoped>
.tools { display: flex; gap: 8px; flex-wrap: wrap; }
.search { width: 240px; }
.filter { margin-bottom: 10px; }
.sub { margin-bottom: 16px; padding: 10px; background: #fff; border: 1px dashed var(--line); border-radius: 12px; }
.sub .chip { font-size: 12px; padding: 4px 10px; }
.searching { display: flex; align-items: center; gap: 10px; margin: 4px 0 16px; }
</style>
