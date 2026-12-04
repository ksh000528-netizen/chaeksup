<template>
  <section class="hero">
    <div class="text">
      <p class="eyebrow">데이터로 고르고, 같이 읽는 도서 커뮤니티</p>
      <h1>책숲에서 다음에 읽을 책을 찾아보세요</h1>
      <p class="desc">도서 {{ fmtNumber(stats.total) }}권의 판매량·평점·리뷰를 한눈에 비교하고, 읽은 책에 대한 이야기를 나눠요.</p>
      <div class="actions">
        <RouterLink :to="{ name: 'ItemsList' }" class="btn primary">도서 둘러보기</RouterLink>
        <RouterLink :to="{ name: 'Insights' }" class="btn">데이터 인사이트 보기</RouterLink>
      </div>
    </div>
    <div class="numbers">
      <div><strong>{{ fmtNumber(stats.total) }}</strong><span>도서</span></div>
      <div><strong>{{ fmtNumber(stats.publishers) }}</strong><span>출판사</span></div>
      <div><strong>⭐ {{ fmtRating(stats.rating) }}</strong><span>평균 평점</span></div>
      <div><strong>{{ fmtNumber(stats.posts) }}</strong><span>게시글</span></div>
    </div>
  </section>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import { fmtNumber, fmtRating } from '@/utils/format'

defineProps({ stats: { type: Object, required: true } })
</script>

<style scoped>
.hero {
  background: linear-gradient(135deg, #2b8a3e, #087f5b 60%, #0b7285);
  color: #fff; border-radius: 20px; padding: 44px 40px; display: grid;
  grid-template-columns: 1.6fr 1fr; gap: 32px; align-items: center;
}
.eyebrow { font-size: 14px; opacity: .85; }
h1 { font-size: 32px; line-height: 1.3; margin: 0 0 12px; word-break: keep-all; }
.desc { opacity: .9; }
.actions { display: flex; gap: 8px; margin-top: 20px; }
.actions .btn:not(.primary) { background: rgba(255, 255, 255, .15); color: #fff; border-color: rgba(255, 255, 255, .3); }
.actions .btn.primary { background: #fff; color: var(--point-dark); border-color: #fff; }
.numbers { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.numbers div { background: rgba(255, 255, 255, .12); border-radius: 14px; padding: 16px; display: flex; flex-direction: column; }
.numbers strong { font-size: 24px; }
.numbers span { font-size: 13px; opacity: .8; }
@media (max-width: 860px) { .hero { grid-template-columns: 1fr; padding: 28px 22px; } }
</style>
