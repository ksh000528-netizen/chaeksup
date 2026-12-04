<template>
  <form class="comment-form" @submit.prevent="submit">
    <input v-model.trim="author" type="text" placeholder="닉네임" maxlength="12" class="nick" />
    <input v-model.trim="content" type="text" placeholder="댓글을 남겨 주세요" maxlength="300" class="text" />
    <button class="btn primary" :disabled="!content">등록</button>
  </form>
  <p v-if="error" class="error-text">{{ error }}</p>
</template>

<script setup>
import { ref } from 'vue'

const emit = defineEmits(['add'])

const author = ref(localStorage.getItem('11-pjt.nickname') ?? '')
const content = ref('')
const error = ref('')

function submit() {
  if (!author.value) {
    error.value = '닉네임을 입력해 주세요.'
    return
  }
  if (content.value.length < 2) {
    error.value = '댓글은 2자 이상 써 주세요.'
    return
  }
  error.value = ''
  localStorage.setItem('11-pjt.nickname', author.value)
  emit('add', { author: author.value, content: content.value })
  content.value = ''
}
</script>

<style scoped>
.comment-form { display: flex; gap: 8px; }
.nick { width: 120px; }
.text { flex: 1; }
</style>
