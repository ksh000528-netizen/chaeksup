<template>
  <section>
    <p v-if="!item" class="empty">항목을 찾을 수 없습니다. <RouterLink :to="{ name: 'ItemsList' }">목록으로</RouterLink></p>
    <template v-else>
      <button class="btn sm back" @click="goBack">← 뒤로</button>

      <div class="card detail">
        <BookCover :item="item" size="lg" class="cover" />
        <div class="info">
          <div class="tags">
            <span class="badge" :style="{ background: colorOf(item.category), color: '#fff' }">{{ item.category }}</span>
            <span v-for="g in item.genres.filter((x) => x !== item.category)" :key="g" class="badge">{{ g }}</span>
            <span v-if="item.salesOutlier" class="badge hot">🔥 초대형 베스트셀러</span>
          </div>
          <h1>{{ item.title }}</h1>
          <p class="sub">{{ item.author }} 지음 · {{ item.publisher }} · {{ item.year ?? '출간연도 미상' }}</p>

          <dl class="facts">
            <div><dt>정가</dt><dd>{{ fmtWon(item.price) }}</dd></div>
            <div><dt>평점</dt><dd>⭐ {{ fmtRating(item.rating) }} <small>/ 5.0</small></dd></div>
            <div><dt>판매량</dt><dd>{{ fmtNumber(item.sales) }}부</dd></div>
            <div><dt>리뷰</dt><dd>{{ fmtNumber(item.reviews) }}개</dd></div>
          </dl>

          <div class="ranks">
            <span v-for="r in ranks" :key="r.label">{{ item.category }} 분류 {{ r.label }} <strong>상위 {{ r.top }}%</strong></span>
          </div>

          <div class="actions">
            <RouterLink :to="{ name: 'PostWrite', params: { itemId: item.id } }" class="btn primary">✏️ 이 책으로 게시글 쓰기</RouterLink>
            <RouterLink :to="{ name: 'ItemsList', query: { category: item.category } }" class="btn">같은 분류 더 보기</RouterLink>
          </div>
        </div>
      </div>

      <div class="grid cols-2 charts">
        <div class="card"><ItemPositionChart :item="item" :peers="peers" /></div>
        <div class="card"><ItemVsCategoryChart :item="item" :peers="peers" /></div>
      </div>

      <PriceExchange :price="item.price" />

      <section class="card">
        <div class="card-head">
          <h2>이 책에 대한 게시글 {{ relatedPosts.length }}</h2>
        </div>
        <p v-if="!relatedPosts.length" class="muted">아직 이 책에 대한 글이 없어요. 첫 글을 남겨 보세요!</p>
        <ul v-else class="posts">
          <li v-for="p in relatedPosts" :key="p.id">
            <RouterLink :to="{ name: 'PostDetail', params: { postId: p.id } }">
              <strong>{{ p.title }}</strong>
              <span class="muted">{{ p.author }} · {{ fmtDay(p.createdAt) }} · 💬 {{ p.comments.length }}</span>
            </RouterLink>
          </li>
        </ul>
      </section>

      <section class="card">
        <h2>같은 분류의 비슷한 책</h2>
        <div class="grid cols-5">
          <ItemCard v-for="s in similar" :key="s.id" :item="s" />
        </div>
      </section>
    </template>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import BookCover from '@/components/items/BookCover.vue'
import ItemCard from '@/components/items/ItemCard.vue'
import PriceExchange from '@/components/items/PriceExchange.vue'
import ItemPositionChart from '@/components/charts/ItemPositionChart.vue'
import ItemVsCategoryChart from '@/components/charts/ItemVsCategoryChart.vue'
import { colorOf, fmtDay, fmtNumber, fmtRating, fmtWon, percentileOf } from '@/utils/format'

const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})
const route = useRoute()
const router = useRouter()

const item = computed(() => props.items.find((it) => it.id === route.params.itemId))

const peers = computed(() => props.items.filter((it) => it.category === item.value.category))

const ranks = computed(() =>
  [
    { key: 'sales', label: '판매량' },
    { key: 'rating', label: '평점' },
  ].map(({ key, label }) => ({ label, top: Math.max(1, 100 - (percentileOf(peers.value, key, item.value[key]) ?? 0)) })),
)

const relatedPosts = computed(() => props.posts.filter((p) => p.itemId === item.value.id))

const similar = computed(() =>
  peers.value
    .filter((it) => it.id !== item.value.id && it.genre === item.value.genre)
    .sort((a, b) => Math.abs(a.price - item.value.price) - Math.abs(b.price - item.value.price) || b.rating - a.rating)
    .slice(0, 5),
)

function goBack() {
  if (window.history.state?.back) router.back()
  else router.push({ name: 'ItemsList' })
}
</script>

<style scoped>
.back { margin-bottom: 12px; }
.detail { display: grid; grid-template-columns: 240px 1fr; gap: 32px; align-items: start; }
.tags { display: flex; gap: 6px; flex-wrap: wrap; }
.badge.hot { background: #fff4e6; color: #e8590c; }
.sub { color: var(--sub); }
.facts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 18px 0 12px; }
.facts div { background: #f8f9fa; border-radius: 12px; padding: 12px 14px; }
.facts dt { font-size: 12px; color: var(--sub); }
.facts dd { margin: 2px 0 0; font-size: 18px; font-weight: 700; }
.facts small { font-size: 12px; color: var(--sub); font-weight: 400; }
.ranks { display: flex; gap: 16px; flex-wrap: wrap; font-size: 14px; color: #495057; }
.ranks strong { color: var(--point-dark); }
.actions { display: flex; gap: 8px; margin-top: 18px; flex-wrap: wrap; }
.charts { margin: 16px 0; }
.charts .card + .card { margin-top: 0; }
.posts { list-style: none; padding: 0; margin: 0; }
.posts li + li { border-top: 1px solid var(--line); }
.posts a { display: flex; justify-content: space-between; padding: 10px 2px; gap: 8px; }
@media (max-width: 760px) {
  .detail { grid-template-columns: 1fr; }
  .detail .cover { max-width: 200px; }
  .facts { grid-template-columns: 1fr 1fr; }
}
</style>
