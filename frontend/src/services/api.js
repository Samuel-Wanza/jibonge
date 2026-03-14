import axios from 'axios'

const API_BASE = '/api'

export const sendMessage = async (messages, sessionId = null, language = 'EN') => {
  const response = await axios.post(`${API_BASE}/chat`, {
    messages,
    session_id: sessionId,
    language,
  })
  return response.data
}

export const getSession = async (sessionId) => {
  const response = await axios.get(`${API_BASE}/session/${sessionId}`)
  return response.data
}

export const generateReport = async (sessionId) => {
  const response = await axios.post(`${API_BASE}/report/${sessionId}`)
  return response.data
}

export const downloadPDF = async (sessionId) => {
  const response = await axios.get(`${API_BASE}/report/pdf/${sessionId}`, {
    responseType: 'blob',
  })
  const url = window.URL.createObjectURL(new Blob([response.data]))
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', `jibonge-report-${sessionId}.pdf`)
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}

export const checkHealth = async () => {
  const response = await axios.get(`${API_BASE}/health`)
  return response.data
}
