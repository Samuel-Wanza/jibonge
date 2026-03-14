import { useState, useRef, useEffect, useCallback } from 'react'
import { useChat } from '../hooks/useChat'
import { TypingIndicator } from '../components/TypingIndicator'
import { RiskBadge } from '../components/RiskBadge'
import { CrisisAlert } from '../components/CrisisAlert'
import { WellnessCard } from '../components/WellnessCard'
import { ReportPanel } from '../components/ReportPanel'
import { MoodChart, saveMoodEntry } from '../components/MoodChart'
import { BreathingExercise } from '../components/BreathingExercise'
import { FacilitiesFinder } from '../components/FacilitiesFinder'
import { LanguageToggle } from '../components/LanguageToggle'
import { Logo } from '../components/Logo'

const getWelcome = (lang) => ({
  role: 'assistant',
  content: lang === 'SW'
    ? `Habari! 👋 Mimi ni Jibonge — "jibonge" — nafasi yako salama ya kuzungumza.

Haijalishi unachopitia — huzuni, wasiwasi, au kutaka mtu wa kusikiliza — niko hapa. Kila unachoshiriki kinabaki kati yetu.

Uko sawa? Unajisikiaje leo?`
    : `Habari! 👋 Mimi ni Jibonge — "speak out" — your safe space to open up about how you're feeling.

Whether you're going through a tough time, feeling anxious, or just need someone to listen — I'm here. Everything you share stays between us.

Uko sawa? How are you feeling today?`
})

const getQuickPrompts = (lang) => lang === 'SW'
  ? [
      'Nimekuwa na msongo wa mawazo siku hizi',
      'Sina usingizi na sijiwezi kuacha kufikiri',
      'Ninahisi kutokuwa na matumaini',
      'Nataka tu kuzungumza na mtu',
    ]
  : [
      "I've been feeling really stressed lately",
      "I'm struggling to sleep and can't stop worrying",
      "I feel hopeless and don't know what to do",
      "I just want to talk to someone",
    ]

export const ChatPage = () => {
  const [language, setLanguage] = useState('EN')
  const { messages, sessionId, isLoading, riskLevel, mentalHealthData, sendUserMessage, resetChat } = useChat(language)
  const [input, setInput] = useState('')
  const [showSidebar, setShowSidebar] = useState(true)
  const [showBreathing, setShowBreathing] = useState(false)
  const [showFacilities, setShowFacilities] = useState(false)
  const [activeMobileTab, setActiveMobileTab] = useState('chat')
  const [isListening, setIsListening] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const recognitionRef = useRef(null)

  const welcomeMessage = getWelcome(language)
  const allMessages = [welcomeMessage, ...messages]

  // Save mood to history whenever it updates
  useEffect(() => {
    if (mentalHealthData && sessionId) {
      saveMoodEntry(sessionId, mentalHealthData.mood_score, riskLevel)
    }
  }, [mentalHealthData, sessionId, riskLevel])

  // Auto-show breathing for moderate risk
  useEffect(() => {
    if (riskLevel === 'MODERATE' && messages.length > 0) setShowBreathing(true)
  }, [riskLevel])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return
    const text = input
    setInput('')
    await sendUserMessage(text)
    inputRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // Voice input
  const toggleVoice = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('Voice input is not supported in this browser. Try Chrome.')
      return
    }
    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = language === 'SW' ? 'sw-KE' : 'en-KE'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      setInput(prev => prev ? prev + ' ' + transcript : transcript)
      setIsListening(false)
    }
    recognition.onerror = () => setIsListening(false)
    recognition.onend = () => setIsListening(false)
    recognitionRef.current = recognition
    recognition.start()
    setIsListening(true)
  }, [isListening, language])

  const handleLanguageChange = (lang) => {
    setLanguage(lang)
    resetChat()
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 flex-1 overflow-y-auto">
        {/* Logo */}
        <div className="mb-6">
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-9 h-9 rounded-xl bg-sage-600 flex items-center justify-center flex-shrink-0">
              <Logo size={26} />
            </div>
            <div>
              <h1 className="font-display text-lg font-semibold text-sage-900 leading-tight">Jibonge</h1>
              <p className="text-xs text-sage-400">Speak out · Sema ukweli</p>
            </div>
          </div>
        </div>

        {/* Language toggle */}
        <div className="mb-5">
          <p className="text-xs text-sage-400 mb-2 uppercase tracking-wide">Language</p>
          <LanguageToggle language={language} onChange={handleLanguageChange} />
        </div>

        {/* Risk */}
        {messages.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-sage-400 mb-2 uppercase tracking-wide">Status</p>
            <RiskBadge level={riskLevel} />
          </div>
        )}

        {riskLevel === 'HIGH' && <CrisisAlert />}
        {mentalHealthData && <WellnessCard data={mentalHealthData} />}
        <MoodChart />

        {/* Breathing */}
        {(riskLevel === 'MODERATE' || riskLevel === 'HIGH' || showBreathing) && (
          showBreathing
            ? <BreathingExercise onClose={() => setShowBreathing(false)} />
            : <button onClick={() => setShowBreathing(true)} className="w-full py-2.5 px-4 rounded-xl border border-sage-200 text-sage-600 text-sm hover:bg-sage-50 transition-colors mb-3">
                🧘 Start breathing exercise
              </button>
        )}

        {/* Facilities */}
        {showFacilities
          ? <FacilitiesFinder />
          : messages.length > 0 && (
            <button onClick={() => setShowFacilities(true)} className="w-full py-2.5 px-4 rounded-xl border border-sage-200 text-sage-600 text-sm hover:bg-sage-50 transition-colors mb-3">
              🏥 Find support near you
            </button>
          )
        }

        {/* Report */}
        {messages.length >= 4 && <ReportPanel sessionId={sessionId} />}

        {/* Quick prompts */}
        {messages.length === 0 && (
          <div>
            <p className="text-xs text-sage-400 mb-3 uppercase tracking-wide">Start with</p>
            <div className="space-y-2">
              {getQuickPrompts(language).map((p, i) => (
                <button key={i} onClick={() => { setInput(p); inputRef.current?.focus() }}
                  className="w-full text-left text-xs text-sage-600 bg-sage-50 hover:bg-sage-100 px-3 py-2.5 rounded-lg transition-colors leading-relaxed">
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {messages.length > 0 && (
        <div className="p-4 border-t border-sage-100">
          <button onClick={resetChat}
            className="w-full py-2 rounded-lg text-xs text-sage-500 hover:text-sage-700 hover:bg-sage-50 transition-colors">
            + {language === 'SW' ? 'Anza kipindi kipya' : 'Start new session'}
          </button>
        </div>
      )}
    </div>
  )

  const chatArea = (
    <>
      {/* Top bar */}
      <header className="h-14 bg-white border-b border-sage-100 flex items-center px-4 gap-3 flex-shrink-0">
        <button onClick={() => setShowSidebar(s => !s)}
          className="hidden md:flex p-1.5 rounded-lg hover:bg-sage-50 text-sage-400 hover:text-sage-600 transition-colors">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <rect x="2" y="4" width="14" height="1.5" rx="0.75" fill="currentColor"/>
            <rect x="2" y="8.25" width="10" height="1.5" rx="0.75" fill="currentColor"/>
            <rect x="2" y="12.5" width="14" height="1.5" rx="0.75" fill="currentColor"/>
          </svg>
        </button>

        {/* Mobile logo */}
        <div className="flex md:hidden items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-sage-600 flex items-center justify-center">
            <Logo size={20} />
          </div>
          <span className="font-display text-sm font-semibold text-sage-900">Jibonge</span>
        </div>

        <div className="flex-1 hidden md:block">
          <p className="text-sm font-medium text-sage-800">Check-in session</p>
          <p className="text-xs text-sage-400">Confidential · Safe space</p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <LanguageToggle language={language} onChange={handleLanguageChange} />
          {messages.length > 0 && (
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-sage-400 animate-pulse-soft"/>
              <span className="text-xs text-sage-400 hidden sm:block">Active</span>
            </div>
          )}
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {allMessages.map((msg, i) => (
          <div key={i} className={`flex items-end gap-2 message-enter ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-sage-200 flex items-center justify-center flex-shrink-0 mb-0.5">
                <Logo size={18} />
              </div>
            )}
            <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
              {msg.content.split('\n').map((line, j, arr) => (
                <span key={j}>{line}{j < arr.length - 1 && <br />}</span>
              ))}
            </div>
          </div>
        ))}
        {isLoading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 bg-white border-t border-sage-100 p-4">
        {riskLevel === 'HIGH' && (
          <div className="flex items-center gap-2 mb-3 px-1">
            <span className="text-red-400 text-xs">⚠</span>
            <p className="text-xs text-red-500">
              {language === 'SW'
                ? 'Kama uko hatarini, piga simu: '
                : 'If you\'re in immediate danger, please call '}
              <strong>0800 723 253</strong>
            </p>
          </div>
        )}
        <div className="flex items-end gap-2">
          {/* Voice button */}
          <button
            onClick={toggleVoice}
            title={isListening ? 'Stop listening' : 'Voice input'}
            className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
              isListening
                ? 'bg-red-100 text-red-500 animate-pulse'
                : 'bg-sage-100 text-sage-500 hover:bg-sage-200'
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <rect x="5" y="1" width="6" height="9" rx="3"/>
              <path d="M2 8a6 6 0 0012 0" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
              <line x1="8" y1="14" x2="8" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="5" y1="16" x2="11" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>

          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={language === 'SW' ? 'Andika hapa... (Enter kutuma)' : 'Share how you\'re feeling... (Enter to send)'}
            rows={1}
            className="flex-1 resize-none rounded-xl border border-sage-200 bg-sage-50 px-4 py-3 text-sm text-sage-800 placeholder-sage-300 focus:outline-none focus:border-sage-400 focus:bg-white transition-colors leading-relaxed"
            style={{ maxHeight: 120 }}
            onInput={e => {
              e.target.style.height = 'auto'
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
            }}
          />

          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="w-11 h-11 rounded-xl bg-sage-600 hover:bg-sage-700 disabled:bg-sage-200 flex items-center justify-center transition-colors flex-shrink-0"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M15 9L3 3l2 6-2 6 12-6z" fill="white"/>
            </svg>
          </button>
        </div>
        <p className="text-center text-xs text-sage-300 mt-2">
          {language === 'SW'
            ? 'Jibonge si mbadala wa huduma za afya ya akili'
            : 'Jibonge is not a substitute for professional mental health care'}
        </p>
      </div>
    </>
  )

  return (
    <div className="flex h-screen bg-sage-50 overflow-hidden">
      {/* Desktop sidebar */}
      <aside className={`${showSidebar ? 'w-72' : 'w-0'} transition-all duration-300 overflow-hidden flex-shrink-0 bg-white border-r border-sage-100 hidden md:flex flex-col`}>
        {sidebarContent}
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {chatArea}
      </main>

      {/* Mobile bottom nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-sage-100 flex z-10">
        {[
          { id: 'chat', icon: '💬', label: 'Chat' },
          { id: 'insights', icon: '📊', label: 'Insights' },
          { id: 'support', icon: '🏥', label: 'Support' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveMobileTab(tab.id)}
            className={`flex-1 py-3 flex flex-col items-center gap-0.5 text-xs transition-colors ${
              activeMobileTab === tab.id ? 'text-sage-700' : 'text-sage-400'
            }`}>
            <span style={{ fontSize: 16 }}>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Mobile panels */}
      {activeMobileTab === 'insights' && (
        <div className="md:hidden fixed inset-0 bg-sage-50 z-20 overflow-y-auto pb-20 pt-4 px-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg text-sage-900">Insights</h2>
            <button onClick={() => setActiveMobileTab('chat')} className="text-sage-400 text-sm">✕</button>
          </div>
          {mentalHealthData && <WellnessCard data={mentalHealthData} />}
          <MoodChart />
          {showBreathing
            ? <BreathingExercise onClose={() => setShowBreathing(false)} />
            : <button onClick={() => setShowBreathing(true)} className="w-full py-2.5 px-4 rounded-xl border border-sage-200 text-sage-600 text-sm hover:bg-sage-50 transition-colors mb-3">
                🧘 Start breathing exercise
              </button>
          }
          {messages.length >= 4 && <ReportPanel sessionId={sessionId} />}
        </div>
      )}

      {activeMobileTab === 'support' && (
        <div className="md:hidden fixed inset-0 bg-sage-50 z-20 overflow-y-auto pb-20 pt-4 px-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg text-sage-900">Support</h2>
            <button onClick={() => setActiveMobileTab('chat')} className="text-sage-400 text-sm">✕</button>
          </div>
          {riskLevel === 'HIGH' && <CrisisAlert />}
          <FacilitiesFinder />
        </div>
      )}
    </div>
  )
}
