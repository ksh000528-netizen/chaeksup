<template>
  <section>
    <div class="page-head">
      <div>
        <h1>독서 게시판</h1>
        <p class="desc">전체 {{ posts.length }}개의 글</p>
      </div>
      <select v-model="sort">
        <option value="recent">최신 순</option>
        <option value="comments">댓글 많은 순</option>
        <option value="rating">내 평점 높은 순</option>
      </select>
    </div>

    <div class="chips filter">
      <button class="chip" :class="{ active: !category }" @click="category = ''">전체<span class="cnt">{{ posts.length }}</span></button>
      <button v-for="c in categories" :key="c.name" class="chip" :class="{ active: category === c.name }" @click="category = c.name">
        {{ c.name }}<span class="cnt">{{ c.count }}</span>
      </button>
    </div>

    <div v-if="!posts.length" class="card empty">
      <p>아직 게시글이 없어요.</p>
      <RouterLink :to="{ name: 'ItemsList' }" class="btn primary">책 고르러 가기</RouterLink>
    </div>
    <p v-else-if="!shown.length" class="empty">이 분류에는 아직 글이 없어요.</p>
    <div v-else class="list">
      <RouterLink v-for="post in shown" :key="post.id" :to="{ name: 'PostDetail', params: { postId: post.id } }" class="card post">
        <img v-if="post.chart" :src="post.chart.image" alt="" class="thumb" />
        <div v-else class="thumb placeholder" :style="{ background: colorOf(post.category) }">📖</div>
        <div class="body">
          <span class="badge" :style="{ background: withAlpha(colorOf(post.category), 0.12), color: colorOf(post.category) }">{{ post.category }}</span>
          <h2>{{ post.title }}</h2>
          <p class="preview">{{ post.content }}</p>
          <p class="muted">📚 {{ post.itemTitle }} · {{ post.author }} · {{ fmtDay(post.createdAt) }}</p>
        </div>
        <div class="side">
          <span class="stars">{{ '★'.repeat(post.myRating) }}<span class="off">{{ '★'.repeat(5 - post.myRating) }}</span></span>
          <span>💬 {{ post.comments.length }}</span>
          <span v-if="post.chart" class="muted">📎 차트</span>
        </div>
      </RouterLink>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { colorOf, fmtDay, groupBy, withAlpha } from '@/utils/format'

const props = defineProps({ posts: { type: Array, required: true } })

const category = ref('')
const sort = ref('recent')

const categories = computed(() =>
  [...groupBy(props.posts, (p) => p.category).entries()].map(([name, list]) => ({ name, count: list.length })),
)

const shown = computed(() => {
  const list = category.value ? props.posts.filter((p) => p.category === category.value) : props.posts.slice()
  if (sort.value === 'comments') return list.sort((a, b) => b.comments.length - a.comments.length)
  if (sort.value === 'rating') return list.sort((a, b) => b.myRating - a.myRating)
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
})
</script>

<style scoped>
.filter { margin-bottom: 16px; }
.list { display: flex; flex-direction: column; gap: 12px; }
.list .card + .card { margin-top: 0; }
.post { display: grid; grid-template-columns: 140px 1fr auto; gap: 18px; align-items: center; padding: 14px; transition: box-shadow .15s; }
.post:hover { box-shadow: 0 6px 20px rgba(0, 0, 0, .08); }
.thumb { width: 140px; aspect-ratio: 16 / 10; object-fit: cover; border-radius: 10px; border: 1px solid var(--line); }
.placeholder { display: grid; place-items: center; font-size: 32px; opacity: .8; }
.body { min-width: 0; }
.body h2 { margin: 6px 0 4px; font-size: 17px; }
.preview { color: #495057; font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.side { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; font-size: 13px; }
.stars { color: #fab005; }
.stars .off { color: #dee2e6; }
.empty .btn { margin-top: 12px; }
@media (max-width: 640px) { .post { grid-template-columns: 1fr; } .side { flex-direction: row; } }
</style>
