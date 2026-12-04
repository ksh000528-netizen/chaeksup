import { chat } from './gms'

export async function analyzeCharts(summary) {
  const messages = [
    {
      role: 'system',
      content:
        '너는 도서 시장 데이터 분석가야. 사용자가 집계된 통계(JSON)를 주면 차트에서 읽을 수 있는 특징과 인사이트를 한국어로 정리해. ' +
        '숫자는 반드시 주어진 값만 근거로 쓰고, 없는 수치는 지어내지 마. ' +
        '응답은 JSON 으로: {"headline": "한 줄 요약", "insights": [{"title": "짧은 제목", "detail": "근거 수치를 포함한 1~2문장"}], "caution": "해석할 때 주의할 점 1문장"}. insights 는 3~5개.',
    },
    { role: 'user', content: JSON.stringify(summary) },
  ]
  return chat(messages, { json: true })
}

export async function improvePost({ title, content, book }) {
  const messages = [
    {
      role: 'system',
      content:
        '너는 독서 커뮤니티 글을 다듬어 주는 편집자야. 글쓴이의 말투와 의견은 살리고 맞춤법, 띄어쓰기, 어색한 문장, 흐름만 고쳐. 내용을 새로 지어내지 마. ' +
        '제목에 책 이름 등 새 단어를 덧붙이지 말고, 고칠 게 없으면 제목은 그대로 둬. 줄바꿈 위치는 원문을 따라. ' +
        '응답은 JSON 으로: {"title": "다듬은 제목", "content": "다듬은 본문", "feedback": [{"before": "원래 표현", "after": "바꾼 표현", "reason": "바꾼 이유"}], "comment": "글 전체에 대한 한두 문장 총평"}. feedback 은 최대 5개.',
    },
    {
      role: 'user',
      content: JSON.stringify({ book, title, content }),
    },
  ]
  return chat(messages, { json: true })
}
