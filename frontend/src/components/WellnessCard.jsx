export const WellnessCard = ({ data }) => {
  if (!data) return null

  const moodEmoji = data.mood_score >= 8 ? '😊' : data.mood_score >= 5 ? '😐' : '😔'
  const moodColor = data.mood_score >= 8 ? 'text-sage-600' : data.mood_score >= 5 ? 'text-warm-600' : 'text-red-500'

  return (
    <div className="glass-card p-4 mb-4 animate-fade-in">
      <p className="text-xs font-medium text-sage-500 uppercase tracking-wide mb-3">
        Session Insights
      </p>
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center">
          <p className="text-lg mb-0.5">{moodEmoji}</p>
          <p className={`text-lg font-semibold ${moodColor}`}>{data.mood_score}/10</p>
          <p className="text-xs text-sage-400">Mood</p>
        </div>
        <div className="text-center">
          <p className="text-lg mb-0.5">🧠</p>
          <p className="text-lg font-semibold text-sage-700">{data.phq9_score ?? '—'}</p>
          <p className="text-xs text-sage-400">PHQ-9</p>
        </div>
        <div className="text-center">
          <p className="text-lg mb-0.5">💭</p>
          <p className="text-lg font-semibold text-sage-700">{data.gad7_score ?? '—'}</p>
          <p className="text-xs text-sage-400">GAD-7</p>
        </div>
      </div>
      {data.recommended_action && (
        <div className="mt-3 pt-3 border-t border-sage-100">
          <p className="text-xs text-sage-600">
            <span className="font-medium">Suggested: </span>
            {data.recommended_action}
          </p>
        </div>
      )}
    </div>
  )
}
