<template>
  <form class="card post-form" @submit.prevent="submit">
    <div class="field">
      <label for="title">제목</label>
      <input id="title" v-model.trim="form.title" type="text" maxlength="60" placeholder="예) 출퇴근길에 읽기 딱 좋은 책" />
    </div>

    <div class="grid cols-2">
      <div class="field">
        <label for="author">닉네임</label>
        <input id="author" v-model.trim="form.author" type="text" maxlength="12" placeholder="닉네임" />
      </div>
      <div class="field">
        <label>내 평점</label>
        <div class="stars">
          <button v-for="n in 5" :key="n" type="button" :class="{ on: n <= form.myRating }" @click="form.myRating = n">★</button>
          <span class="muted">{{ form.myRating }} / 5</span>
        </div>
      </div>
    </div>

    <div class="field">
      <div class="content-head">
        <label for="content">내용</label>
        <button type="button" class="btn sm ai-btn" :disabled="!canAskAi" :title="hasGmsKey ? '' : '.env 에 GMS_KEY 가 필요해요'" @click="askAi">
          ✨ AI 글 다듬기
        </button>
      </div>
      <textarea id="content" v-model="form.content" rows="10" placeholder="책을 읽고 느낀 점, 추천하고 싶은 이유 등을 자유롭게 적어 주세요. (20자 이상)"></textarea>
      <span class="hint">{{ form.content.trim().length }}자 <template v-if="!hasGmsKey">· AI 글 다듬기는 .env 에 GMS_KEY 를 넣으면 쓸 수 있어요</template></span>
    </div>

    <div class="field">
      <label>차트 첨부 <span class="muted">(데이터 인사이트 화면에서 "첨부함에 담기"한 차트)</span></label>
      <p v-if="!charts.length" class="muted">
        첨부함이 비어 있어요. <RouterLink :to="{ name: 'Insights' }" class="link">데이터 인사이트</RouterLink>에서 차트를 담아 오세요.
      </p>
      <div v-else class="chart-pick">
        <button
          v-for="c in charts"
          :key="c.id"
          type="button"
          class="pick"
          :class="{ on: form.chartId === c.id }"
          @click="form.chartId = form.chartId === c.id ? '' : c.id"
        >
          <img :src="c.image" :alt="c.title" />
          <span>{{ c.title }}</span>
        </button>
      </div>
    </div>

    <p v-if="error" class="error-text">{{ error }}</p>
    <div class="foot">
      <button type="button" class="btn" @click="emit('cancel')">취소</button>
      <button class="btn primary">게시글 등록</button>
    </div>

    <AiWritingModal
      v-if="ai.open"
      :original="ai.original"
      :loading="ai.loading"
      :result="ai.result"
      :error="ai.error"
      @close="ai.open = false"
      @apply="applyAi"
    />
  </form>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import AiWritingModal from './AiWritingModal.vue'
import { hasGmsKey } from '@/api/gms'
import { improvePost } from '@/api/ai'

const props = defineProps({
  item: { type: Object, required: true },
  charts: { type: Array, default: () => [] },
})
const emit = defineEmits(['submit', 'cancel'])

const form = reactive({
  title: '',
  author: localStorage.getItem('11-pjt.nickname') ?? '',
  myRating: 4,
  content: '',
  chartId: '',
})
const error = ref('')

const ai = reactive({ open: false, loading: false, result: null, error: '', original: { title: '', content: '' } })
const canAskAi = computed(() => hasGmsKey && form.title && form.content.trim().length >= 10)

async function askAi() {
  Object.assign(ai, { open: true, loading: true, result: null, error: '', original: { title: form.title, content: form.content } })
  try {
    ai.result = await improvePost({
      title: form.title,
      content: form.content,
      book: { 제목: props.item.title, 저자: props.item.author, 장르: props.item.genre },
    })
  } catch (e) {
    ai.error = e.message
  } finally {
    ai.loading = false
  }
}

function applyAi({ title, content }) {
  form.title = title || form.title
  form.content = content || form.content
  ai.open = false
}

function submit() {
  if (!form.title) return (error.value = '제목을 입력해 주세요.')
  if (!form.author) return (error.value = '닉네임을 입력해 주세요.')
  if (form.content.trim().length < 20) return (error.value = '내용은 20자 이상 써 주세요.')
  error.value = ''
  localStorage.setItem('11-pjt.nickname', form.author)
  const chart = props.charts.find((c) => c.id === form.chartId)
  emit('submit', {
    title: form.title,
    author: form.author,
    myRating: form.myRating,
    content: form.content.trim(),
    chart: chart ? { title: chart.title, image: chart.image } : null,
  })
}
</script>

<style scoped>
.post-form .grid { gap: 0 16px; }
.stars { display: flex; align-items: center; gap: 2px; }
.stars button { border: none; background: none; font-size: 26px; color: #dee2e6; cursor: pointer; padding: 0 2px; line-height: 1; }
.stars button.on { color: #fab005; }
.content-head { display: flex; justify-content: space-between; align-items: center; }
.ai-btn { border-color: #b2f2bb; color: var(--point-dark); }
.chart-pick { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.pick { border: 2px solid var(--line); border-radius: 12px; background: #fff; padding: 0; overflow: hidden; cursor: pointer; text-align: left; font: inherit; }
.pick img { aspect-ratio: 16 / 9; object-fit: contain; width: 100%; }
.pick span { display: block; font-size: 12px; padding: 6px 8px; color: #495057; border-top: 1px solid var(--line); }
.pick.on { border-color: var(--point); box-shadow: 0 0 0 3px #d3f9d8; }
.link { color: var(--point-dark); text-decoration: underline; }
.foot { display: flex; justify-content: flex-end; gap: 8px; }
</style>
