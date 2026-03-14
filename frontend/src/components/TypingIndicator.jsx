export const TypingIndicator = () => (
  <div className="flex items-end gap-2 message-enter">
    <div className="w-7 h-7 rounded-full bg-sage-200 flex items-center justify-center text-xs flex-shrink-0">
      MB
    </div>
    <div className="chat-bubble-ai flex items-center gap-1.5 py-3 px-4">
      <div className="typing-dot" />
      <div className="typing-dot" />
      <div className="typing-dot" />
    </div>
  </div>
)
