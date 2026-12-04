<template>
  <div class="modal-backdrop" @click.self="!loading && emit('close')">
    <div class="modal">
      <template v-if="loading">
        <h2 class="center">AI 피드백 진행 중</h2>
        <LoadingSpinner message="AI 가 글을 읽고 다듬는 중이에요. 잠시만 기다려 주세요..." />
      </template>

      <template v-else-if="error">
        <h2>AI 피드백 실패</h2>
        <p class="error-text">{{ error }}</p>
        <div class="foot"><button class="btn" @click="emit('close')">닫기</button></div>
      </template>

      <template v-else-if="result">
        <h2>✨ AI 피드백 결과</h2>
        <p v-if="result.comment" class="comment">💬 {{ result.comment }}</p>

        <div class="legend"><span class="del">삭제된 부분</span><span class="ins">추가된 부분</span></div>

        <h3>제목</h3>
        <p class="diff">
          <span v-for="(part, i) in titleDiff" :key="i" :class="{ ins: part.added, del: part.removed }">{{ part.value }}</span>
        </p>

        <h3>본문</h3>
        <p class="diff body">
          <span v-for="(part, i) in contentDiff" :key="i" :class="{ ins: part.added, del: part.removed }">{{ part.value }}</span>
        </p>

        <template v-if="result.feedback?.length">
          <h3>수정 세부 내역</h3>
          <ul class="feedback">
            <li v-for="(f, i) in result.feedback" :key="i">
              <div><span class="del">{{ f.before }}</span> → <span class="ins">{{ f.after }}</span></div>
              <p class="muted">{{ f.reason }}</p>
            </li>
          </ul>
        </template>

        <div class="foot">
          <button class="btn" @click="emit('close')">원래 글 유지</button>
          <button class="btn primary" @click="emit('apply', { title: result.title, content: result.content })">AI 수정본 적용</button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { diffWords } from 'diff'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const props = defineProps({
  original: { type: Object, required: true },
  loading: { type: Boolean, default: false },
  result: { type: Object, default: null },
  error: { type: String, default: '' },
})
const emit = defineEmits(['close', 'apply'])

const titleDiff = computed(() => diffWords(props.original.title, props.result?.title ?? props.original.title))
const contentDiff = computed(() => diffWords(props.original.content, props.result?.content ?? props.original.content))
</script>

<style scoped>
.center { text-align: center; }
h3 { font-size: 14px; color: #495057; margin-top: 16px; }
.comment { background: #ebfbee; border-radius: 10px; padding: 10px 12px; }
.legend { display: flex; gap: 10px; font-size: 12px; margin-top: 8px; }
.diff { background: #f8f9fa; border-radius: 10px; padding: 12px 14px; line-height: 1.8; }
.diff.body { white-space: pre-wrap; }
.ins { background: #d3f9d8; color: #2b8a3e; border-radius: 3px; padding: 0 2px; }
.del { background: #ffe3e3; color: #c92a2a; text-decoration: line-through; border-radius: 3px; padding: 0 2px; }
.feedback { list-style: none; padding: 0; margin: 0; }
.feedback li { border-left: 3px solid var(--point); padding: 6px 12px; margin-bottom: 8px; background: #f8f9fa; border-radius: 0 8px 8px 0; }
.feedback p { margin: 2px 0 0; }
.foot { display: flex; justify-content: flex-end; gap: 8px; margin-top: 20px; }
</style>
