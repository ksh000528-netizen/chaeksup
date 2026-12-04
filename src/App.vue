<template>
  <NavBar :post-count="posts.length" />
  <main class="container">
    <LoadingSpinner v-if="status === 'loading'" message="도서 10,000권 불러오는 중..." />
    <div v-else-if="status === 'error'" class="empty">
      <p>데이터를 불러오지 못했습니다: {{ error }}</p>
      <button class="btn" @click="load">다시 시도</button>
    </div>
    <RouterView v-else v-slot="{ Component, route }">
      <component
        :is="Component"
        :key="route.fullPath.split('?')[0]"
        v-bind="viewProps(route.name)"
        @create-post="createPost"
        @delete-post="deletePost"
        @add-comment="addComment"
        @save-chart="saveChart"
        @remove-chart="removeChart"
      />
    </RouterView>
  </main>
  <footer class="footer">책숲 · 도서 데이터 10,000권으로 만든 SSAFY 11-pjt</footer>
</template>

<script setup>
import { onMounted, ref, shallowRef, watch } from 'vue'
import { RouterView } from 'vue-router'
import axios from 'axios'
import NavBar from '@/components/NavBar.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import { inspect, parseJsonl, preprocess } from '@/utils/preprocess'

const items = shallowRef([])
const report = shallowRef(null)
const status = ref('idle')
const error = ref('')

async function load() {
  status.value = 'loading'
  try {
    const { data } = await axios.get(`${import.meta.env.BASE_URL}data/books_publishing.jsonl`, {
      responseType: 'text',
      transformResponse: (r) => r,
    })
    const rows = parseJsonl(data)
    items.value = preprocess(rows)
    report.value = inspect(rows, items.value)
    status.value = 'ready'
  } catch (e) {
    error.value = e.message
    status.value = 'error'
  }
}
onMounted(load)

const STORAGE_KEY = '11-pjt.posts'
const CHART_KEY = '11-pjt.charts'
const posts = ref(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'))
const charts = ref(JSON.parse(localStorage.getItem(CHART_KEY) ?? '[]'))

function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    alert('브라우저 저장 공간이 가득 찼어요. 차트 첨부함이나 오래된 게시글을 정리해 주세요.')
  }
}
watch(posts, (v) => persist(STORAGE_KEY, v), { deep: true })
watch(charts, (v) => persist(CHART_KEY, v), { deep: true })

function createPost(post) {
  posts.value.unshift({ ...post, comments: [] })
}

function deletePost(postId) {
  posts.value = posts.value.filter((p) => p.id !== postId)
}

function addComment({ postId, content, author }) {
  const post = posts.value.find((p) => p.id === postId)
  if (!post) return
  post.comments.push({ id: Date.now().toString(36), author, content, createdAt: new Date().toISOString() })
}

function saveChart(chart) {
  charts.value = [{ id: Date.now().toString(36), createdAt: new Date().toISOString(), ...chart }, ...charts.value].slice(0, 6)
}

function removeChart(chartId) {
  charts.value = charts.value.filter((c) => c.id !== chartId)
}

function viewProps(name) {
  if (name === 'ItemsList') return { items: items.value }
  if (name === 'Insights') return { items: items.value, report: report.value, charts: charts.value }
  if (name === 'PostsList') return { posts: posts.value }
  if (name === 'PostWrite') return { items: items.value, posts: posts.value, charts: charts.value }
  return { items: items.value, posts: posts.value }
}
</script>
