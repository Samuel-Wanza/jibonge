import { useEffect, useRef } from 'react'

const loadChartJS = () =>
  new Promise((resolve) => {
    if (window.Chart) return resolve(window.Chart)
    const s = document.createElement('script')
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js'
    s.onload = () => resolve(window.Chart)
    document.head.appendChild(s)
  })

export const saveMoodEntry = (sessionId, score, riskLevel) => {
  const history = getMoodHistory()
  const today = new Date().toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })
  const existing = history.findIndex(e => e.sessionId === sessionId)
  const entry = { sessionId, score, riskLevel, date: today, ts: Date.now() }
  if (existing >= 0) history[existing] = entry
  else history.push(entry)
  const trimmed = history.slice(-14)
  localStorage.setItem('jibonge_mood_history', JSON.stringify(trimmed))
}

export const getMoodHistory = () => {
  try {
    return JSON.parse(localStorage.getItem('jibonge_mood_history') || '[]')
  } catch { return [] }
}

const riskColor = (level) => ({
  HIGH: 'rgba(220,38,38,0.8)',
  MODERATE: 'rgba(217,143,44,0.8)',
  LOW: 'rgba(86,135,86,0.8)',
}[level] || 'rgba(86,135,86,0.8)')

export const MoodChart = () => {
  const canvasRef = useRef(null)
  const chartRef = useRef(null)
  const history = getMoodHistory()

  useEffect(() => {
    if (!history.length || !canvasRef.current) return
    loadChartJS().then((Chart) => {
      if (chartRef.current) chartRef.current.destroy()
      const ctx = canvasRef.current.getContext('2d')
      chartRef.current = new Chart(ctx, {
        type: 'line',
        data: {
          labels: history.map(e => e.date),
          datasets: [{
            label: 'Mood score',
            data: history.map(e => e.score),
            borderColor: '#568756',
            backgroundColor: 'rgba(86,135,86,0.08)',
            borderWidth: 2,
            pointBackgroundColor: history.map(e => riskColor(e.riskLevel)),
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 5,
            tension: 0.4,
            fill: true,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: ctx => `Mood: ${ctx.raw}/10`
              }
            }
          },
          scales: {
            y: {
              min: 0, max: 10,
              ticks: { stepSize: 2, font: { size: 10 }, color: '#888780' },
              grid: { color: 'rgba(0,0,0,0.05)' },
              border: { display: false }
            },
            x: {
              ticks: { font: { size: 10 }, color: '#888780' },
              grid: { display: false },
              border: { display: false }
            }
          }
        }
      })
    })
    return () => { if (chartRef.current) chartRef.current.destroy() }
  }, [])

  if (!history.length) return null

  const avg = Math.round(history.reduce((a, e) => a + e.score, 0) / history.length * 10) / 10
  const trend = history.length >= 2
    ? history[history.length - 1].score - history[history.length - 2].score
    : 0

  return (
    <div className="glass-card p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-medium text-sage-500 uppercase tracking-wide">Mood trend</p>
        <div className="flex items-center gap-3">
          <span className="text-xs text-sage-500">Avg: <strong className="text-sage-700">{avg}/10</strong></span>
          <span className={`text-xs font-medium ${trend > 0 ? 'text-sage-600' : trend < 0 ? 'text-red-500' : 'text-sage-400'}`}>
            {trend > 0 ? '↑ Improving' : trend < 0 ? '↓ Declining' : '→ Stable'}
          </span>
        </div>
      </div>
      <div style={{ height: 100 }}>
        <canvas ref={canvasRef} />
      </div>
      <div className="flex items-center gap-3 mt-2">
        <span className="flex items-center gap-1 text-xs text-sage-400"><span className="w-2 h-2 rounded-full bg-sage-600 inline-block"/>Low</span>
        <span className="flex items-center gap-1 text-xs text-sage-400"><span className="w-2 h-2 rounded-full bg-warm-500 inline-block"/>Moderate</span>
        <span className="flex items-center gap-1 text-xs text-sage-400"><span className="w-2 h-2 rounded-full bg-red-500 inline-block"/>High risk</span>
      </div>
    </div>
  )
}
