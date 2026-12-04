import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)
Chart.defaults.font.family = "'Pretendard', system-ui, sans-serif"
Chart.defaults.color = '#495057'
Chart.defaults.maintainAspectRatio = false

Chart.register({
  id: 'whiteBackground',
  beforeDraw(chart) {
    const { ctx, width, height } = chart
    ctx.save()
    ctx.globalCompositeOperation = 'destination-over'
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    ctx.restore()
  },
})

export function baseOptions({ title = '', yTitle = '', indexAxis = 'x' } = {}) {
  return {
    responsive: true,
    indexAxis,
    animation: { duration: 400 },
    plugins: {
      legend: { display: false },
      title: { display: Boolean(title), text: title, font: { size: 14, weight: '600' } },
      tooltip: { padding: 10 },
    },
    scales: {
      x: { grid: { display: indexAxis === 'y' } },
      y: { beginAtZero: true, title: { display: Boolean(yTitle), text: yTitle }, grid: { color: '#f1f3f5' } },
    },
  }
}

export function chartToImage(chartInstance) {
  return chartInstance?.toBase64Image('image/png', 1)
}
