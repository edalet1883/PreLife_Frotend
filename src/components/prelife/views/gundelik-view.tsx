'use client'

import { useMemo, useState } from 'react'
import { BookOpenText, Dices, PencilLine, Search, Trash2, X } from 'lucide-react'
import { ViewHeader, TipNote } from '@/components/prelife/view-shell'
import { JOURNAL_PROMPTS } from '@/lib/data'
import { dateKey, uid, usePreLife, type JournalEntry } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avq', 'sen', 'okt', 'noy', 'dek']
const MOOD_FACES = ['😞', '😔', '😐', '🙂', '😄']

/** Sözlərin sayı */
const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0)

/** Ardıcıl yazılmış günlər */
function streakOf(journal: JournalEntry[]): number {
  const days = new Set(journal.map((j) => j.date))
  if (days.size === 0) return 0
  const now = new Date()
  let offset = days.has(dateKey(now.getTime())) ? 0 : 1
  let s = 0
  for (;;) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset)
    if (days.has(dateKey(d.getTime()))) {
      s++
      offset++
    } else break
  }
  return s
}

/** Yeni/redaktə forması */
function EntryForm({
  initial,
  onCancel,
  onSubmit,
}: {
  initial: JournalEntry | null
  onCancel: () => void
  onSubmit: (title: string, text: string, mood: number) => void
}) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [text, setText] = useState(initial?.text ?? '')
  const [mood, setMood] = useState(initial?.mood ?? 3)
  const [prompt, setPrompt] = useState<string | null>(null)

  const valid = text.trim().length >= 3

  return (
    <section className="pl-card p-5" aria-label={initial ? 'Qeydi redaktə et' : 'Yeni jurnal qeydi'}>
      <div className="flex items-center justify-between gap-2">
        <p className="pl-eyebrow">
          <i aria-hidden="true" />
          {initial ? 'Qeydi redaktə et' : 'Yeni qeyd'}
        </p>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Formanı bağla"
          className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--tint)] hover:text-[var(--ink)]"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      {/* Təsadüfi sual */}
      <div className="mt-4 flex items-center justify-between gap-3 rounded-[14px] bg-[var(--tint)] p-3.5">
        <p className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-[var(--muted)]">
          {prompt ?? 'Nə yazacağını bilmirsən? Təsadüfi sual al:'}
        </p>
        <button
          type="button"
          onClick={() => setPrompt(JOURNAL_PROMPTS[Math.floor(Math.random() * JOURNAL_PROMPTS.length)])}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--line-strong)] text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
          aria-label="Təsadüfi sual ver"
        >
          <Dices className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Başlıq (istəyə görə)"
          aria-label="Qeydin başlığı"
          maxLength={80}
          className="rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
        />
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          placeholder="Bu gün nə oldu, nə hiss etdin?"
          aria-label="Qeydin mətni"
          className="resize-none rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-sm leading-relaxed outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {MOOD_FACES.map((f, i) => (
              <button
                key={f}
                type="button"
                onClick={() => setMood(i + 1)}
                aria-label={`Əhval: ${i + 1} / 5`}
                aria-pressed={mood === i + 1}
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-[10px] border text-lg transition-all',
                  mood === i + 1
                    ? 'border-[var(--accent)] bg-[var(--accent)]/12'
                    : 'border-[var(--line)] opacity-40 grayscale hover:opacity-70'
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11.5px] text-[var(--muted)]">{wordCount(text)} söz</span>
            <button
              type="button"
              disabled={!valid}
              onClick={() => onSubmit(title.trim(), text.trim(), mood)}
              className={cn(
                'rounded-full px-5 py-2 text-[13px] font-semibold transition-opacity',
                valid
                  ? 'bg-[var(--deep)] text-[var(--deep-ink)] hover:opacity-90'
                  : 'cursor-not-allowed bg-[var(--raised)] text-[var(--muted)]'
              )}
            >
              {initial ? 'Yenilə' : 'Yadda saxla'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function GundelikView() {
  const { toast } = useToast()
  const journal = usePreLife((s) => s.journal)
  const addJournal = usePreLife((s) => s.addJournal)
  const updateJournal = usePreLife((s) => s.updateJournal)
  const deleteJournal = usePreLife((s) => s.deleteJournal)

  const [formOpen, setFormOpen] = useState(true)
  const [editing, setEditing] = useState<JournalEntry | null>(null)
  const [q, setQ] = useState('')
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const today = dateKey()
  const streak = useMemo(() => streakOf(journal), [journal])
  const totalWords = useMemo(() => journal.reduce((a, j) => a + wordCount(j.text), 0), [journal])

  const list = useMemo(() => {
    const needle = q.trim().toLocaleLowerCase('az')
    if (!needle) return journal
    return journal.filter(
      (j) =>
        j.title.toLocaleLowerCase('az').includes(needle) ||
        j.text.toLocaleLowerCase('az').includes(needle)
    )
  }, [journal, q])

  const todayCount = journal.filter((j) => j.date === today).length

  const submit = (title: string, text: string, mood: number) => {
    if (editing) {
      updateJournal(editing.id, { title, text, mood })
      toast({ title: 'Qeyd yeniləndi' })
      setEditing(null)
    } else {
      addJournal({ id: uid(), date: today, title, text, mood, createdAt: Date.now() })
      toast({ title: 'Qeyd yadda saxlandı', description: 'Gündəliyinə əlavə olundu' })
    }
    setFormOpen(false)
  }

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Mind · Gündəlik"
        title="Gündəlik"
        sub="Şəxsi jurnal — hər gün bir qeyd, ay sonu aydın mənzərə"
        right={
          !formOpen && !editing ? (
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--deep)] px-4 py-2 text-[13px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
            >
              <PencilLine className="size-4" aria-hidden="true" />
              Yeni qeyd
            </button>
          ) : undefined
        }
      />

      {/* Statistika */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{journal.length}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Qeydlər</p>
        </div>
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{streak}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Gün seriya</p>
        </div>
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{totalWords}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Yazılmış söz</p>
        </div>
      </div>

      <div
        className={cn(
          'grid grid-cols-1 items-start gap-5',
          /* Forma açıqdansa iki sütun, qapalıda tam en */
          formOpen || editing ? 'lg:grid-cols-[minmax(320px,420px)_minmax(0,1fr)]' : ''
        )}
      >
        {/* SOL — forma */}
        {(formOpen || editing) && (
          <EntryForm
            key={editing?.id ?? 'new'}
            initial={editing}
            onCancel={() => {
              setFormOpen(false)
              setEditing(null)
            }}
            onSubmit={submit}
          />
        )}

        {/* SAĞ — axtarış + qeydlər */}
        <div className="flex min-w-0 flex-col gap-4">
          <label className="flex items-center gap-2.5 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 transition-colors focus-within:border-[var(--accent)]">
            <Search className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Qeydlər arasında axtar..."
              aria-label="Jurnalda axtarış"
              className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
            />
          </label>

          {todayCount === 0 && !formOpen && !editing && (
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              className="flex items-center gap-3 rounded-[16px] border border-dashed border-[var(--line-strong)] p-4 text-left transition-colors hover:border-[var(--accent)]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--tint)]">
                <BookOpenText className="size-5 text-[var(--accent)]" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[13.5px] font-semibold">Bu günün qeydi hələ yazılmayıb</span>
                <span className="block text-[12px] text-[var(--muted)]">Bir cümlə ilə başla — 30 saniyə çəkməz</span>
              </span>
            </button>
          )}

          {list.length > 0 ? (
            <ul className="pl-scroll flex max-h-[560px] flex-col gap-3 overflow-y-auto pr-1">
              {list.map((j) => (
                <li key={j.id} className="pl-card p-4.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="text-xl" aria-hidden="true">
                        {MOOD_FACES[Math.max(0, Math.min(4, j.mood - 1))]}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-semibold">
                          {j.title || 'Qeydsiz'}
                        </p>
                        <p className="text-[11.5px] text-[var(--muted)]">
                          {j.date.split('-')[2]} {MONTHS[Number(j.date.split('-')[1]) - 1]}
                          {j.date === today && <span className="ml-1 text-[var(--accent-text)]">· bu gün</span>}
                          <span className="ml-1.5">· {wordCount(j.text)} söz</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(j)
                          setFormOpen(false)
                          window.scrollTo({ top: 0, behavior: 'smooth' })
                        }}
                        aria-label="Qeydi redaktə et"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--tint)] hover:text-[var(--ink)]"
                      >
                        <PencilLine className="size-4" aria-hidden="true" />
                      </button>
                      {confirmId === j.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              deleteJournal(j.id)
                              setConfirmId(null)
                              toast({ title: 'Qeyd silindi' })
                            }}
                            className="rounded-full border border-[var(--alert)] px-2.5 py-1 text-[11px] font-semibold text-[var(--alert)]"
                          >
                            Sil
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmId(null)}
                            className="rounded-full border border-[var(--line-strong)] px-2.5 py-1 text-[11px] font-semibold"
                          >
                            Xeyr
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmId(j.id)}
                          aria-label="Qeydi sil"
                          className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--tint)] hover:text-[var(--alert)]"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-2.5 whitespace-pre-wrap text-[13px] leading-relaxed text-[var(--ink)]">
                    {j.text}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-[16px] bg-[var(--tint)] p-6 text-center text-[13px] text-[var(--muted)]">
              {q ? 'Axtarışa uyğun qeyd yoxdur.' : 'Jurnal hələ boşdur — ilk qeydi yaz.'}
            </div>
          )}
        </div>
      </div>

      <TipNote>
        Qeydlər yalnız sənin brauzerində saxlanılır — gündəlik bir cümlə belə, ayın sonunda öz
        hekayəni yenidən oxuyursan.
      </TipNote>
    </div>
  )
}
