import { useState } from 'react'
import { Logo } from './Logo'

export const ConsentScreen = ({ onAccept }) => {
  const [checked, setChecked] = useState(false)

  return (
    <div className="min-h-screen bg-sage-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-14 h-14 rounded-2xl bg-sage-600 flex items-center justify-center">
              <Logo size={36} />
            </div>
          </div>
          <h1 className="font-display text-3xl font-semibold text-sage-900 mb-1">Jibonge</h1>
          <p className="text-sage-500 text-sm italic">Speak out · Sema ukweli</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-sage-100 shadow-sm p-6 mb-4">
          <h2 className="font-display text-lg text-sage-800 mb-4">Before we begin</h2>

          <div className="space-y-4 text-sm text-sage-600 leading-relaxed">
            <div className="flex gap-3">
              <span className="text-sage-400 mt-0.5 flex-shrink-0">🌿</span>
              <p>Jibonge is a <strong className="text-sage-800">safe, confidential space</strong> to talk about your mental wellbeing. Your conversations are private.</p>
            </div>
            <div className="flex gap-3">
              <span className="text-sage-400 mt-0.5 flex-shrink-0">⚠️</span>
              <p>Jibonge is <strong className="text-sage-800">not a substitute</strong> for professional mental healthcare. If you are in crisis, please contact a qualified professional.</p>
            </div>
            <div className="flex gap-3">
              <span className="text-sage-400 mt-0.5 flex-shrink-0">📞</span>
              <p>If you feel you are in immediate danger, call <strong className="text-sage-800">Befrienders Kenya: 0800 723 253</strong> (free, 24/7).</p>
            </div>
            <div className="flex gap-3">
              <span className="text-sage-400 mt-0.5 flex-shrink-0">🤖</span>
              <p>You are speaking with an <strong className="text-sage-800">AI assistant</strong>, not a human counsellor. It is designed to support, not diagnose or treat.</p>
            </div>
          </div>

          {/* Checkbox */}
          <label className="flex items-start gap-3 mt-6 cursor-pointer group">
            <div className="relative mt-0.5">
              <input
                type="checkbox"
                checked={checked}
                onChange={e => setChecked(e.target.checked)}
                className="sr-only"
              />
              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${checked ? 'bg-sage-600 border-sage-600' : 'border-sage-300 group-hover:border-sage-500'}`}>
                {checked && (
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
            </div>
            <p className="text-sm text-sage-600 leading-relaxed">
              I understand that Jibonge is an AI support tool and <strong className="text-sage-800">not a replacement for professional mental healthcare</strong>. I am 18 years or older, or have parental consent.
            </p>
          </label>
        </div>

        {/* CTA */}
        <button
          onClick={onAccept}
          disabled={!checked}
          className={`w-full py-3.5 rounded-xl font-medium text-sm transition-all duration-200 ${
            checked
              ? 'bg-sage-600 hover:bg-sage-700 text-white shadow-sm active:scale-95'
              : 'bg-sage-200 text-sage-400 cursor-not-allowed'
          }`}
        >
          I understand — Jibonge sasa (Speak out now)
        </button>

        <p className="text-center text-xs text-sage-400 mt-4">
          Powered by AI · Built for Kenya
        </p>
      </div>
    </div>
  )
}
