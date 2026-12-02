'use client'

import { useEffect, useRef, useState } from 'react'
import { usePreLife } from '@/lib/store'
import { StarMark } from './logo'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Send, X, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Msg {
  role: 'user' | 'assistant'
  content: string
}

const SUGGESTIONS = [
  'Həftəlik məşq planı təklif et',
  'Zülal üçün nə yeməliyəm?',
  'Stresi necə azada bilərəm?',
  'Motivasiya üçün kitab tövsiyə et',
]

export function AiWidget() {
  const { aiOpen, setAiOpen } = usePreLife()
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'assistant',
      content: 'Salam! Mən PreLife AI-yəm — idman, qidalanma, psixologiya və kitablar haqqında istədiyini soruş.',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, aiOpen, loading])

  const send = async (text?: string) => {
    const content = (text ?? input).trim()
    if (!content || loading) return
    const next: Msg[] = [...messages, { role: 'user', content }]
    setMessages(next)
    setInput('')
    setLoading(true)
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.slice(1) }),
      })
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string }
      const reply: string = data.reply ?? ''
      const error: string = data.error ?? ''
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: reply || error || 'Cavab alınmadı — bir azdan yenidən cəhd et.',
        },
      ])
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Şəbəkə xətası — bağlantını yoxla və yenidən cəhd et.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setAiOpen(!aiOpen)}
        className={cn(
          'fixed bottom-5 right-5 z-50 flex h-13 w-13 items-center justify-center rounded-full p-3.5 shadow-[var(--shadow-2)] transition-transform hover:scale-105 active:scale-95',
          'bg-[var(--deep)] text-[var(--deep-ink)]'
        )}
        style={{ height: 52, width: 52 }}
        aria-label={aiOpen ? 'PreLife AI köməkçini bağla' : 'PreLife AI köməkçini aç'}
      >
        {aiOpen ? <X className="h-5 w-5" /> : <Sparkles className="h-5 w-5" style={{ color: 'var(--accent)' }} />}
      </button>

      {aiOpen && (
        <div
          className="fixed bottom-[86px] right-5 z-50 flex h-[480px] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-[var(--r-lg)] border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-3)]"
          role="dialog"
          aria-label="PreLife AI köməkçi"
        >
          <div className="flex items-center gap-2.5 border-b border-[var(--line)] bg-[var(--deep)] px-4 py-3 text-[var(--deep-ink)]">
            <StarMark className="h-4.5 w-4.5" style={{ color: 'var(--accent)', height: 18, width: 18 }} />
            <div className="flex-1">
              <p className="text-[13.5px] font-semibold leading-tight">PreLife AI</p>
              <p className="text-[11px] opacity-80">İdman · Qidalanma · Psixologiya</p>
            </div>
            <button onClick={() => setAiOpen(false)} className="rounded-full p-1.5 hover:bg-white/10" aria-label="Bağla">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div ref={scrollRef} className="pl-scroll flex-1 space-y-3 overflow-y-auto bg-[var(--bg)] p-4">
            {messages.map((m, i) => (
              <div key={i} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div
                  className={cn(
                    'max-w-[85%] whitespace-pre-wrap rounded-[16px] px-3.5 py-2.5 text-[13.5px] leading-relaxed',
                    m.role === 'user'
                      ? 'rounded-br-sm bg-[var(--deep)] text-[var(--deep-ink)]'
                      : 'rounded-bl-sm border border-[var(--line)] bg-[var(--raised)] text-[var(--ink)]'
                  )}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-[16px] rounded-bl-sm border border-[var(--line)] bg-[var(--raised)] px-4 py-3">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--accent)] [animation-delay:0ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--accent)] [animation-delay:150ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--accent)] [animation-delay:300ms]" />
                </div>
              </div>
            )}
            {messages.length <= 1 && !loading && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-full border border-[var(--line-strong)] bg-[var(--raised)] px-3 py-1.5 text-[12px] text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--ink)]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-[var(--line)] bg-[var(--surface)] p-3">
            <div className="flex items-end gap-2">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    send()
                  }
                }}
                placeholder="Sualını yaz..."
                className="max-h-24 min-h-[44px] flex-1 resize-none rounded-[14px] border-[var(--line-strong)] bg-[var(--bg)] text-[13.5px]"
                rows={1}
                aria-label="PreLife AI-ya mesaj yaz"
              />
              <Button
                onClick={() => send()}
                disabled={loading || !input.trim()}
                size="icon"
                className="h-11 w-11 shrink-0 rounded-[14px] bg-[var(--deep)] text-[var(--deep-ink)] hover:bg-[var(--deep)]/90"
                aria-label="Göndər"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
