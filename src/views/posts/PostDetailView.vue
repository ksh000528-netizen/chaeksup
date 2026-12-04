<template>
  <section>
    <p v-if="!post" class="empty">게시글을 찾을 수 없습니다. <RouterLink :to="{ name: 'PostsList' }">목록으로</RouterLink></p>
    <template v-else>
      <RouterLink :to="{ name: 'PostsList' }" class="btn sm back">← 게시판</RouterLink>

      <article class="card">
        <span class="badge">{{ post.category }}</span>
        <h1>{{ post.title }}</h1>
        <div class="meta">
          <span>✍️ {{ post.author }}</span>
          <span>{{ fmtDate(post.createdAt) }}</span>
          <span class="stars">{{ '★'.repeat(post.myRating) }}<span class="off">{{ '★'.repeat(5 - post.myRating) }}</span></span>
          <button class="btn sm danger del" @click="remove">삭제</button>
        </div>

        <p class="content">{{ post.content }}</p>

        <figure v-if="post.chart" class="chart">
          <img :src="post.chart.image" :alt="post.chart.title" />
          <figcaption>📊 첨부 차트 · {{ post.chart.title }}</figcaption>
        </figure>

        <div class="ref">
          <p class="muted">이 글이 다룬 책</p>
          <ItemCard v-if="item" :item="item" horizontal />
          <p v-else class="muted">{{ post.itemTitle }} (데이터에서 찾을 수 없음)</p>
        </div>
      </article>

      <section class="card">
        <h2>댓글 {{ post.comments.length }}</h2>
        <ul v-if="post.comments.length" class="comments">
          <li v-for="c in post.comments" :key="c.id">
            <div class="c-head"><strong>{{ c.author }}</strong><span class="muted">{{ fmtDate(c.createdAt) }}</span></div>
            <p>{{ c.content }}</p>
          </li>
        </ul>
        <p v-else class="muted">첫 댓글을 남겨 보세요.</p>
        <CommentForm @add="(c) => emit('add-comment', { postId: post.id, ...c })" />
      </section>
    </template>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import CommentForm from '@/components/comments/CommentForm.vue'
import ItemCard from '@/components/items/ItemCard.vue'
import { fmtDate } from '@/utils/format'

const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
})
const emit = defineEmits(['add-comment', 'delete-post'])
const route = useRoute()
const router = useRouter()

const post = computed(() => props.posts.find((p) => p.id === route.params.postId))
const item = computed(() => props.items.find((it) => it.id === post.value?.itemId))

function remove() {
  if (!confirm('이 게시글을 삭제할까요?')) return
  emit('delete-post', post.value.id)
  router.push({ name: 'PostsList' })
}
</script>

<style scoped>
.back { margin-bottom: 12px; }
.meta { display: flex; align-items: center; gap: 14px; color: var(--sub); font-size: 14px; padding-bottom: 16px; border-bottom: 1px solid var(--line); }
.del { margin-left: auto; }
.stars { color: #fab005; }
.stars .off { color: #dee2e6; }
.content { white-space: pre-wrap; font-size: 16px; line-height: 1.8; margin: 20px 0; }
.chart { margin: 0 0 20px; border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
.chart figcaption { padding: 8px 12px; font-size: 13px; color: #495057; background: #f8f9fa; }
.ref { max-width: 460px; }
.comments { list-style: none; padding: 0; margin: 0 0 16px; }
.comments li { padding: 12px 0; border-bottom: 1px solid var(--line); }
.comments p { margin: 4px 0 0; }
.c-head { display: flex; gap: 10px; align-items: baseline; }
</style>
