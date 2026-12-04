<template>
  <header class="nav-wrap">
    <nav class="navbar">
      <RouterLink :to="{ name: 'Landing' }" class="brand">📚 책숲</RouterLink>
      <div class="links">
        <RouterLink :to="{ name: 'ItemsList' }">도서 목록</RouterLink>
        <RouterLink :to="{ name: 'Insights' }">데이터 인사이트</RouterLink>
        <RouterLink :to="{ name: 'PostsList' }">
          독서 게시판 <span v-if="postCount" class="count">{{ postCount }}</span>
        </RouterLink>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { RouterLink } from 'vue-router'

defineProps({ postCount: { type: Number, default: 0 } })
</script>

<style scoped>
.nav-wrap { position: sticky; top: 0; z-index: 20; background: rgba(255, 255, 255, .92); backdrop-filter: blur(8px); border-bottom: 1px solid var(--line); }
.navbar { max-width: 1160px; margin: 0 auto; padding: 0 20px; height: 60px; display: flex; align-items: center; justify-content: space-between; }
.brand { font-weight: 800; font-size: 20px; color: var(--point-dark); }
.links { display: flex; gap: 4px; }
.links a { padding: 8px 12px; border-radius: 8px; font-size: 15px; color: #495057; }
.links a:hover { background: #f1f3f5; }
.links a.router-link-active { color: var(--point-dark); font-weight: 700; background: var(--point-soft); }
.count { display: inline-block; background: var(--point); color: #fff; font-size: 11px; border-radius: 999px; padding: 0 6px; margin-left: 2px; }
</style>
