'use client'

import { useMemo, useState } from 'react'
import { CalendarCheck, Search, Star, X } from 'lucide-react'
import { ViewHeader, SectionHead, TipNote } from '@/components/prelife/view-shell'
import { PSIXOLOQLAR, SESSION_TOPICS, type Psixoloq } from '@/lib/data'
import { dateKey, uid, usePreLife, type SessionEntry } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

const WD_SHORT = ['B.e.', 'Ç.a.', 'Çər', 'C.a.', 'Cüm', 'Şən', 'Baz']
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avq', 'sen', 'okt', 'noy', 'dek']

/** Növbəti 10 gün — bron üçün tarix çipləri */
function nextDays(n: number): { key: string; wd: string; day: string }[] {
  const out: { key: string; wd: string; day: string }[] = []
  const now = new Date()
  for (let i = 0; i < n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
    out.push({
      key: dateKey(d.getTime()),
      wd: WD_SHORT[(d.getDay() + 6) % 7],
      day: `${d.getDate()} ${MONTHS[d.getMonth()]}`,
    })
  }
  return out
}

const TIME_SLOTS = ['10:00', '11:30', '14:00', '15:30', '17:00', '19:00']

/** Psixoloq kartı + bron paneli */
function PsixoloqCard({ p, hasSession }: { p: Psixoloq; hasSession: boolean }) {
  const { toast } = useToast()
  const addSession = usePreLife((s) => s.addSession)

  const [booking, setBooking] = useState(false)
  const [date, setDate] = useState<string | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [topic, setTopic] = useState<string>(SESSION_TOPICS[0])

  const days = useMemo(() => nextDays(10), [])
  const initials = p.name
    .split(' ')
    .map((w) => w.charAt(0))
    .join('')

  const confirm = () => {
    if (!date || !time) return
    const s: SessionEntry = {
      id: uid(),
      psixologId: p.id,
      psixolog: p.name,
      role: p.role,
      date,
      time,
      topic,
      price: p.price,
      status: 'upcoming',
    }
    addSession(s)
    setBooking(false)
    setDate(null)
    setTime(null)
    toast({
      title: 'Seans təsdiqləndi',
      description: `${p.name} · ${date} ${time} · ${topic}`,
    })
  }

  return (
    <article className="pl-card flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--deep)] text-[14px] font-bold text-[var(--deep-ink)]"
            aria-hidden="true"
          >
            {initials}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-[14.5px] font-semibold text-[var(--ink)]">{p.name}</h3>
            <p className="truncate text-[12.5px] text-[var(--muted)]">{p.role}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <p className="text-[15px] font-bold text-[var(--accent-text)]">{p.price} ₼</p>
          <p className="flex items-center gap-1 text-[11.5px] font-semibold text-[var(--muted)]">
            <Star className="size-3 fill-[var(--accent)] text-[var(--accent)]" aria-hidden="true" />
            {p.rating.toFixed(1)}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {p.tags.map((t) => (
          <span key={t} className="tag">
            {t}
          </span>
        ))}
        {hasSession && (
          <span className="tag border-[var(--accent)] text-[var(--accent-text)]">
            Seansın var
          </span>
        )}
      </div>

      <p className="mt-3 text-[13px] leading-relaxed text-[var(--muted)]">{p.about}</p>
      <p className="mt-2.5 text-[12px] text-[var(--muted)]">
        <span className="font-semibold text-[var(--ink)]">{p.exp}</span> ·{' '}
        {p.methods.join(' · ')}
      </p>

      {!booking ? (
        <button
          type="button"
          onClick={() => setBooking(true)}
          className="mt-5 w-full rounded-full bg-[var(--deep)] py-2.5 text-[13px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90 sm:w-auto sm:self-start sm:px-6"
        >
          Seans ayır
        </button>
      ) : (
        <div className="mt-5 rounded-[14px] border border-[var(--line)] bg-[var(--tint)] p-4">
          {/* Bron paneli — tarix, saat, mövzu */}
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-bold uppercase tracking-wide text-[var(--muted)]">
              Tarix seç
            </p>
            <button
              type="button"
              onClick={() => setBooking(false)}
              aria-label="Bronu bağla"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--raised)] hover:text-[var(--ink)]"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {days.map((d) => (
              <button
                key={d.key}
                type="button"
                className="filter"
                data-active={date === d.key}
                onClick={() => setDate(d.key)}
              >
                {d.wd} · {d.day}
              </button>
            ))}
          </div>

          <p className="mt-4 text-[12px] font-bold uppercase tracking-wide text-[var(--muted)]">
            Saat
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {TIME_SLOTS.map((t) => (
              <button
                key={t}
                type="button"
                className="filter"
                data-active={time === t}
                onClick={() => setTime(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <p className="mt-4 text-[12px] font-bold uppercase tracking-wide text-[var(--muted)]">
            Mövzu
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {SESSION_TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                className="filter"
                data-active={topic === t}
                onClick={() => setTopic(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={confirm}
            disabled={!date || !time}
            className={cn(
              'mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-[13px] font-semibold transition-opacity',
              date && time
                ? 'bg-[var(--deep)] text-[var(--deep-ink)] hover:opacity-90'
                : 'cursor-not-allowed bg-[var(--raised)] text-[var(--muted)]'
            )}
          >
            <CalendarCheck className="size-4" aria-hidden="true" />
            {date && time ? `Təsdiqlə — ${p.price} ₼` : 'Tarix və saat seç'}
          </button>
        </div>
      )}
    </article>
  )
}

export default function PsixoloqlarView() {
  const sessions = usePreLife((s) => s.sessions)
  const [q, setQ] = useState('')
  const [tag, setTag] = useState<string | null>(null)

  const allTags = useMemo(() => {
    const set = new Set<string>()
    PSIXOLOQLAR.forEach((p) => p.tags.forEach((t) => set.add(t)))
    return Array.from(set)
  }, [])

  const upcomingIds = useMemo(
    () =>
      new Set(
        sessions
          .filter((s) => s.status === 'upcoming' && s.date >= dateKey())
          .map((s) => s.psixologId)
      ),
    [sessions]
  )

  const list = useMemo(() => {
    const needle = q.trim().toLocaleLowerCase('az')
    return PSIXOLOQLAR.filter((p) => {
      const matchQ =
        !needle ||
        p.name.toLocaleLowerCase('az').includes(needle) ||
        p.role.toLocaleLowerCase('az').includes(needle) ||
        p.tags.some((t) => t.toLocaleLowerCase('az').includes(needle))
      const matchTag = !tag || p.tags.includes(tag)
      return matchQ && matchTag
    })
  }, [q, tag])

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Mind · Psixoloqlar"
        title="Psixoloqlar"
        sub="Sertifikatlı mütəxəssislər — bir neçə toxunuşla seans ayır"
      />

      {/* Axtarış + ixtisas filtri */}
      <div className="pl-card flex flex-col gap-4 p-4 sm:p-5">
        <label className="flex items-center gap-2.5 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 transition-colors focus-within:border-[var(--accent)]">
          <Search className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ad, ixtisas və ya mövzu axtar..."
            aria-label="Psixoloq axtar"
            className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
          />
        </label>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className="filter" data-active={tag === null} onClick={() => setTag(null)}>
            Hamısı
          </button>
          {allTags.map((t) => (
            <button key={t} type="button" className="filter" data-active={tag === t} onClick={() => setTag(t)}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <SectionHead
        eyebrow="Birlikdə həll edək"
        title={`${list.length} mütəxəssis hazırdır`}
      />

      {/* Psixoloq gridi */}
      {list.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <PsixoloqCard key={p.id} p={p} hasSession={upcomingIds.has(p.id)} />
          ))}
        </div>
      ) : (
        <div className="rounded-[16px] bg-[var(--tint)] p-5 text-center text-[13px] text-[var(--muted)]">
          Bu filtrə uyğun psixoloq tapılmadı — axtarışı dəyiş.
        </div>
      )}

      <TipNote>
        İlk görüşdə mövzunu &quot;İlk görüş&quot; seç — psixoloq sxemi birlikdə qurur, sonrakı
        seanslar planlı gedir.
      </TipNote>
    </div>
  )
}
