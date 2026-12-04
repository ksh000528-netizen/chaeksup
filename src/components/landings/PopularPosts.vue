<template>
  <section class="card">
    <div class="card-head">
      <h2>💬 인기 게시글</h2>
      <RouterLink :to="{ name: 'PostsList' }" class="btn sm">게시판 가기 →</RouterLink>
    </div>
    <p v-if="!popular.length" class="empty">아직 게시글이 없어요. 마음에 드는 책을 골라 첫 글을 남겨 보세요!</p>
    <ul v-else class="list">
      <li v-for="(post, i) in popular" :key="post.id">
        <RouterLink :to="{ name: 'PostDetail', params: { postId: post.id } }">
          <span class="no">{{ i + 1 }}</span>
          <div class="text">
            <strong>{{ post.title }}</strong>
            <span class="muted">{{ post.itemTitle }} · {{ post.author }}</span>
          </div>
          <span class="cmt">💬 {{ post.comments.length }}</span>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({ posts: { type: Array, required: true } })

const popular = computed(() =>
  props.posts
    .slice()
    .sort((a, b) => b.comments.length - a.comments.length || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5),
)
</script>

<style scoped>
.list { list-style: none; margin: 0; padding: 0; }
.list li + li { border-top: 1px solid var(--line); }
.list a { display: flex; align-items: center; gap: 14px; padding: 12px 4px; }
.list a:hover strong { text-decoration: underline; }
.no { font-weight: 800; color: var(--point); width: 18px; }
.text { display: flex; flex-direction: column; flex: 1; min-width: 0; }
.cmt { font-size: 13px; color: #495057; }
.empty { padding: 24px 0; }
</style>
