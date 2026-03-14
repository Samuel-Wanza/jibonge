import { useState, useEffect, useRef } from 'react'

const PHASES = [
  { label: 'Pumua ndani', sublabel: 'Breathe in', duration: 4, scale: 1.6, color: '#568756' },
  { label: 'Shikilia', sublabel: 'Hold', duration: 7, scale: 1.6, color: '#7aa67a' },
  { label: 'Pumua nje', sublabel: 'Breathe out', duration: 8, scale: 1.0, color: '#a8c4a8' },
]

export const BreathingExercise = ({ onClose }) => {
  const [active, setActive] = useState(false)
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [countdown, setCountdown] = useState(PHASES[0].duration)
  const [cycles, setCycles] = useState(0)
  const intervalRef = useRef(null)

  const phase = PHASES[phaseIdx]

  const start = () => {
    setActive(true)
    setPhaseIdx(0)
    setCountdown(PHASES[0].duration)
    setCycles(0)
  }

  const stop = () => {
    setActive(false)
    clearInterval(intervalRef.current)
    setPhaseIdx(0)
    setCountdown(PHASES[0].duration)
  }

  useEffect(() => {
    if (!active) return
    intervalRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          setPhaseIdx(p => {
            const next = (p + 1) % PHASES.length
            if (next === 0) setCycles(c => c + 1)
            setCountdown(PHASES[next].duration)
            return next
          })
          return PHASES[(phaseIdx + 1) % PHASES.length].duration
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [active, phaseIdx])

  useEffect(() => {
    if (cycles >= 4) stop()
  }, [cycles])

  return (
    <div className="glass-card p-5 mb-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-medium text-sage-500 uppercase tracking-wide">4-7-8 Breathing</p>
        <button onClick={onClose} className="text-sage-300 hover:text-sage-500 text-xs">✕ Close</button>
      </div>

      {/* Animated circle */}
      <div className="flex flex-col items-center py-4">
        <div
          className="rounded-full flex items-center justify-center transition-all"
          style={{
            width: 80,
            height: 80,
            background: `radial-gradient(circle, ${phase.color}33, ${phase.color}11)`,
            border: `2px solid ${phase.color}`,
            transform: active ? `scale(${phase.scale})` : 'scale(1)',
            transition: `transform ${phase.duration}s ease-in-out, border-color 0.5s, background 0.5s`,
          }}
        >
          <span className="text-2xl font-semibold text-sage-700 transition-all"
            style={{ transform: active ? `scale(${1 / phase.scale})` : 'scale(1)', transition: `transform ${phase.duration}s ease-in-out` }}>
            {active ? countdown : ''}
          </span>
        </div>

        <div className="mt-8 text-center">
          {active ? (
            <>
              <p className="text-base font-medium text-sage-800">{phase.label}</p>
              <p className="text-xs text-sage-400 mt-0.5">{phase.sublabel}</p>
              <p className="text-xs text-sage-400 mt-2">Cycle {cycles + 1} of 4</p>
            </>
          ) : (
            <>
              <p className="text-sm text-sage-600 mb-1">Reduce anxiety with 4-7-8 breathing</p>
              <p className="text-xs text-sage-400">In for 4 · Hold for 7 · Out for 8</p>
            </>
          )}
        </div>
      </div>

      <button
        onClick={active ? stop : start}
        className={`w-full py-2.5 rounded-xl text-sm font-medium transition-colors mt-2 ${
          active
            ? 'bg-sage-100 text-sage-600 hover:bg-sage-200'
            : 'bg-sage-600 text-white hover:bg-sage-700'
        }`}
      >
        {active ? 'Stop' : 'Start breathing exercise'}
      </button>
    </div>
  )
}
