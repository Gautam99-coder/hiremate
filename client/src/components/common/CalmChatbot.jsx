import { useEffect, useRef, useState } from 'react'
import { MessageCircleHeart, Send, Sparkles, X } from 'lucide-react'
import api from '../../services/api'

const INITIAL_MESSAGES = [
  {
    id: 'welcome',
    role: 'assistant',
    text: 'Hey there! I’m HireMate Assistant. Ask me about finding roles, AI resume insights, hiring workflows, or pricing.'
  }
]

const QUICK_PROMPTS = [
  'How does HireMate work?',
  'For recruiters',
  'For candidates',
  'Pricing plans'
]

export default function CalmChatbot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState(INITIAL_MESSAGES)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const endRef = useRef(null)

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, open, sending])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const sendMessage = async (text) => {
    const trimmed = text.trim()
    if (!trimmed || sending) return

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed }
    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)
    setInput('')
    setSending(true)

    try {
      const { data } = await api.post('/chat', {
        message: trimmed,
        history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text }))
      })
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data?.reply || 'I’m here to help! Feel free to ask about HireMate’s features or plans.'
        }
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: 'I couldn’t reach the server just now, but you can explore our Solutions and Pricing pages—or try asking again in a moment.'
        }
      ])
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      {open && (
        <section
          aria-label="HireMate Assistant chat"
          className="mb-3 flex h-[30rem] max-h-[calc(100vh-6rem)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[2rem] border border-[#EAE6DD] bg-[#FDFCF8] text-[#232625] shadow-[0_24px_70px_-24px_rgba(35,38,37,0.28)] sm:w-96 animate-fade-up"
        >
          <header className="flex items-center justify-between border-b border-[#EAE6DD] bg-[#EFEDF4] px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-2xl bg-[#FFB7B2] text-[#232625] shadow-xs">
                <Sparkles size={17} />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[#232625]">HireMate Assistant</h2>
                <p className="font-hand text-lg leading-none text-[#5B5372]">here to help, anytime</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="grid h-8 w-8 place-items-center rounded-full bg-white/80 text-[#232625] transition hover:bg-white"
            >
              <X size={16} />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'rounded-br-sm bg-[#232625] text-[#FDFCF8]'
                      : 'rounded-bl-sm border border-[#EAE6DD] bg-[#E8EFE8]/75 text-[#232625]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#EAE6DD] bg-[#E8EFE8]/75 px-4 py-3">
                  <span className="h-2 w-2 rounded-full bg-[#4A6352] animate-breathe" />
                  <span className="h-2 w-2 rounded-full bg-[#E58C86] animate-breathe" style={{ animationDelay: '0.2s' }} />
                  <span className="h-2 w-2 rounded-full bg-[#5B5372] animate-breathe" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            )}

            {messages.length <= 2 && !sending && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="rounded-full border border-[#EAE6DD] bg-white px-3 py-1.5 text-xs font-medium text-[#4A4F4C] transition hover:bg-[#FFB7B2]/30 hover:text-[#232625]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault()
              sendMessage(input)
            }}
            className="flex items-center gap-2 border-t border-[#EAE6DD] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask anything about HireMate…"
              maxLength={500}
              className="flex-1 rounded-full border border-[#EAE6DD] bg-[#FDFCF8] px-4 py-2.5 text-sm text-[#232625] outline-none focus:ring-2 focus:ring-[#FFB7B2]"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send message"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FFB7B2] text-[#232625] transition hover:bg-[#f7a49e] disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close HireMate Assistant' : 'Open HireMate Assistant'}
        className="ml-auto flex items-center gap-2 rounded-full border border-[#EAE6DD] bg-[#FFB7B2] px-4 py-3 text-sm font-semibold text-[#232625] shadow-[0_14px_34px_-12px_rgba(35,38,37,0.32)] transition hover:scale-105 hover:bg-[#f9aba5]"
      >
        {open ? <X size={18} /> : <MessageCircleHeart size={19} />}
        <span className="hidden sm:inline">{open ? 'Close' : 'Ask HireMate'}</span>
      </button>
    </div>
  )
}
