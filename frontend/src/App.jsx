import { useState } from 'react'
import { ChatPage } from './pages/ChatPage'
import { ConsentScreen } from './components/ConsentScreen'

export default function App() {
  const [consented, setConsented] = useState(
    () => sessionStorage.getItem('jibonge_consent') === 'true'
  )

  const handleAccept = () => {
    sessionStorage.setItem('jibonge_consent', 'true')
    setConsented(true)
  }

  if (!consented) return <ConsentScreen onAccept={handleAccept} />
  return <ChatPage />
}
