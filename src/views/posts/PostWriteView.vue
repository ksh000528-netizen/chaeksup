<template>
  <section>
    <p v-if="!item" class="empty">항목을 찾을 수 없습니다. <RouterLink :to="{ name: 'ItemsList' }">목록으로</RouterLink></p>
    <template v-else>
      <div class="page-head">
        <div>
          <h1>게시글 작성</h1>
          <p class="desc">이 책에 대한 생각을 남겨 주세요.</p>
        </div>
      </div>
      <div class="layout">
        <aside>
          <p class="muted">참조 도서</p>
          <ItemCard :item="item" />
        </aside>
        <PostForm :item="item" :charts="charts" @submit="submit" @cancel="router.back()" />
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import ItemCard from '@/components/items/ItemCard.vue'
import PostForm from '@/components/posts/PostForm.vue'

const props = defineProps({
  items: { type: Array, required: true },
  posts: { type: Array, required: true },
  charts: { type: Array, default: () => [] },
})
const emit = defineEmits(['create-post'])
const route = useRoute()
const router = useRouter()

const item = computed(() => props.items.find((it) => it.id === route.params.itemId))

function submit(form) {
  const id = Date.now().toString(36)
  emit('create-post', {
    id,
    itemId: item.value.id,
    itemTitle: item.value.title,
    category: item.value.category,
    ...form,
    createdAt: new Date().toISOString(),
  })
  router.push({ name: 'PostDetail', params: { postId: id } })
}
</script>

<style scoped>
.layout { display: grid; grid-template-columns: 220px 1fr; gap: 24px; align-items: start; }
aside { position: sticky; top: 80px; }
@media (max-width: 760px) { .layout { grid-template-columns: 1fr; } aside { position: static; max-width: 220px; } }
</style>
