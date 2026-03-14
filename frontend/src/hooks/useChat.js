import { useState, useCallback } from 'react'
import { sendMessage } from '../services/api'

export const useChat = (language = 'EN') => {
  const [messages, setMessages] = useState([])
  const [sessionId, setSessionId] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [riskLevel, setRiskLevel] = useState('LOW')
  const [mentalHealthData, setMentalHealthData] = useState(null)
  const [error, setError] = useState(null)

  const sendUserMessage = useCallback(async (content) => {
    if (!content.trim()) return

    const userMessage = { role: 'user', content }
    const updatedMessages = [...messages, userMessage]

    setMessages(updatedMessages)
    setIsLoading(true)
    setError(null)

    try {
      const response = await sendMessage(updatedMessages, sessionId, language)

      setSessionId(response.session_id)
      setRiskLevel(response.risk_level)
      if (response.mental_health_data) {
        setMentalHealthData(response.mental_health_data)
      }

      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: response.reply }
      ])

      return response
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Something went wrong. Please try again.'
      setError(errMsg)
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: language === 'SW'
            ? 'Samahani, kulikuwa na tatizo. Tafadhali jaribu tena. 🙏'
            : 'Samahani, I had trouble connecting. Please try again in a moment. 🙏'
        }
      ])
    } finally {
      setIsLoading(false)
    }
  }, [messages, sessionId, language])

  const resetChat = useCallback(() => {
    setMessages([])
    setSessionId(null)
    setRiskLevel('LOW')
    setMentalHealthData(null)
    setError(null)
  }, [])

  return {
    messages,
    sessionId,
    isLoading,
    riskLevel,
    mentalHealthData,
    error,
    sendUserMessage,
    resetChat,
  }
}
