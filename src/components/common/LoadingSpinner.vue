<template>
  <div class="loading">
    <span class="spinner"></span>
    <p>{{ message }}</p>
  </div>
</template>

<script setup>
defineProps({ message: { type: String, default: '불러오는 중...' } })
</script>

<style scoped>
.loading { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 60px 0; color: var(--sub); }
.spinner { width: 38px; height: 38px; border: 4px solid #d3f9d8; border-top-color: var(--point); border-radius: 50%; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
