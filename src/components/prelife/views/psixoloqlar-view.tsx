'use client'

import { useMemo, useState } from 'react'
import {
  CalendarCheck, Clock, Globe, Instagram, Linkedin, Search, Star,
  TriangleAlert, X, Youtube,
} from 'lucide-react'
import { ViewHeader, SectionHead, TipNote } from '@/components/prelife/view-shell'
import {
  PSIXOLOQLAR, SESSION_DURATION_MIN, SESSION_TOPICS, takenTimesFor, type Psixoloq,
} from '@/lib/data'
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

/** "13:45" → 825 (dəqiqə) */
const toMin = (t: string): number => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

/** İki görüşün üst-üstə düşüb-düşməməsi (seans ~50 dəq) */
const overlaps = (a: string, b: string): boolean => Math.abs(toMin(a) - toMin(b)) < SESSION_DURATION_MIN

/** "09:05" kimi qəbul edilən manual saat üçün validasiya */
const validTime = (t: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)

/** TikTok loqosu — lucide-də brend ikonu yoxdur */
function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 1 0 15.7 15.7V8.29a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-.88.28z" />
    </svg>
  )
}

function SocialLinks({ social }: { social?: Psixoloq['social'] }) {
  if (!social) return null
  const items: { href: string; label: string; icon: React.ReactNode }[] = []
  if (social.instagram)
    items.push({ href: social.instagram, label: 'Instagram', icon: <Instagram className="size-4" /> })
  if (social.linkedin)
    items.push({ href: social.linkedin, label: 'LinkedIn', icon: <Linkedin className="size-4" /> })
  if (social.tiktok)
    items.push({ href: social.tiktok, label: 'TikTok', icon: <TikTokIcon className="size-4" /> })
  if (social.youtube)
    items.push({ href: social.youtube, label: 'YouTube', icon: <Youtube className="size-4" /> })
  if (social.web)
    items.push({ href: social.web, label: 'Sayt', icon: <Globe className="size-4" /> })
  if (items.length === 0) return null
  return (
    <div className="mt-3 flex items-center gap-1.5">
      {items.map((it) => (
        <a
          key={it.label}
          href={it.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${it.label} profili`}
          title={it.label}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-strong)] text-[var(--muted)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
        >
          {it.icon}
        </a>
      ))}
    </div>
  )
}

/** Psixoloq kartı + bron paneli (manual saat + toqquşma qoruması) */
function PsixoloqCard({
  p,
  hasSession,
  allSessions,
}: {
  p: Psixoloq
  hasSession: boolean
  allSessions: SessionEntry[]
}) {
  const { toast } = useToast()
  const addSession = usePreLife((s) => s.addSession)

  const [booking, setBooking] = useState(false)
  const [date, setDate] = useState<string | null>(null)
  const [time, setTime] = useState('')
  const [topic, setTopic] = useState<string>(SESSION_TOPICS[0])

  const days = useMemo(() => nextDays(10), [])

  /** Bu psixoloqun seçilmiş gündəki məşğul saatları:
   *  başqa müştərilərin bronsları (deterministik) + sənin aktiv seansların */
  const busy = useMemo(() => {
    if (!date) return [] as string[]
    const staticTaken = takenTimesFor(p.id, date)
    const mine = allSessions
      .filter((s) => s.psixologId === p.id && s.date === date && s.status === 'upcoming')
      .map((s) => s.time)
    return Array.from(new Set([...staticTaken, ...mine])).sort(
      (a, b) => toMin(a) - toMin(b)
    )
  }, [p.id, date, allSessions])

  const isBusy = date && validTime(time) ? busy.some((b) => overlaps(b, time)) : false

  /** Keçmiş saat yoxlaması — bu gün üçün ən azı 30 dəq sonra olmalıdır */
  const isPast = useMemo(() => {
    if (!date || !validTime(time)) return false
    const now = new Date()
    const [y, m, d] = date.split('-').map(Number)
    const start = new Date(y, m - 1, d, toMin(time) / 60, toMin(time) % 60).getTime()
    return start < now.getTime() + 30 * 60_000
  }, [date, time])

  const canConfirm = !!date && validTime(time) && !isBusy && !isPast

  const confirm = () => {
    if (!date || !validTime(time) || !canConfirm) return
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
    setTime('')
    toast({
      title: 'Seans təsdiqləndi',
      description: `${p.name} · ${date} ${time} · ${topic}`,
    })
  }

  return (
    <article className="pl-card flex flex-col p-0">
      {/* Portret şəkli */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-[var(--r-lg)] bg-[var(--deep)]">
        <img
          src={p.photo}
          alt={`${p.name} — ${p.role}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute bottom-2.5 left-3 flex items-center gap-2">
          <span className="rounded-full bg-black/55 px-2.5 py-1 text-[13px] font-bold text-white backdrop-blur-sm">
            {p.price} ₼
          </span>
          <span className="flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[13px] font-semibold text-white backdrop-blur-sm">
            <Star className="size-3 fill-[var(--accent)] text-[var(--accent)]" aria-hidden="true" />
            {p.rating.toFixed(1)}
          </span>
        </div>
        {hasSession && (
          <span className="absolute right-3 top-3 rounded-full bg-[var(--accent)] px-2.5 py-1 text-[12px] font-bold text-[var(--accent-ink)]">
            Seansın var
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[16.5px] font-semibold text-[var(--ink)]">{p.name}</h3>
        <p className="mt-0.5 text-[13.5px] text-[var(--muted)]">{p.role}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {p.tags.map((t) => (
            <span key={t} className="tag">
              {t}
            </span>
          ))}
        </div>

        <p className="mt-3 text-[14px] leading-relaxed text-[var(--muted)]">{p.about}</p>
        <p className="mt-2.5 text-[13px] text-[var(--muted)]">
          <span className="font-semibold text-[var(--ink)]">{p.exp}</span> ·{' '}
          {p.methods.join(' · ')}
        </p>

        <SocialLinks social={p.social} />

        {!booking ? (
          <button
            type="button"
            onClick={() => setBooking(true)}
            className="mt-5 w-full rounded-full bg-[var(--deep)] py-2.5 text-[14px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90 sm:w-auto sm:self-start sm:px-6"
          >
            Seans ayır
          </button>
        ) : (
          <div className="mt-5 rounded-[14px] border border-[var(--line)] bg-[var(--tint)] p-4">
            {/* Bron paneli — tarix, manual saat, mövzu */}
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">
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
                  onClick={() => {
                    setDate(d.key)
                    setTime('')
                  }}
                >
                  {d.wd} · {d.day}
                </button>
              ))}
            </div>

            <p className="mt-4 flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">
              <Clock className="size-3.5" aria-hidden="true" />
              Saat — istədiyin vaxtı yaz
            </p>
            {/* Manual saat: hər hansı dəqiqə (məs. 12:01) seçilə bilir */}
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              aria-label="Seans saatı"
              className="mt-2.5 w-full rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[var(--accent)]"
            />
            <p className="mt-1.5 text-[12.5px] text-[var(--muted)]">
              Dəqiq dəqiqə yazıla bilər — məsələn 12:01. Seans ~{SESSION_DURATION_MIN} dəqiqədir.
            </p>

            {/* Məşğul saatlar */}
            {date && busy.length > 0 && (
              <div className="mt-3 rounded-[12px] border border-[var(--line)] bg-[var(--bg)] p-3">
                <p className="text-[12px] font-bold uppercase tracking-wide text-[var(--muted)]">
                  Bu gündə məşğul saatlar
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {busy.map((b) => (
                    <span
                      key={b}
                      className="tag border-[var(--line-strong)] text-[var(--muted)] line-through decoration-[var(--alert)]/60"
                      title="Bu vaxt doludur"
                    >
                      {b}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-[12px] leading-relaxed text-[var(--muted)]">
                  Bu saatlara ±{SESSION_DURATION_MIN} dəqiqə yaxın vaxt seçmək olmaz.
                </p>
              </div>
            )}

            {/* Xəbərdarlıqlar */}
            {date && validTime(time) && isPast && (
              <p className="mt-3 flex items-start gap-2 rounded-[12px] bg-[var(--alert)]/10 p-3 text-[13px] font-semibold text-[var(--alert)]">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Bu saat artıq keçib — gələcək vaxt seç (ən azı 30 dəq sonra).
              </p>
            )}
            {date && validTime(time) && isBusy && (
              <p className="mt-3 flex items-start gap-2 rounded-[12px] bg-[var(--alert)]/10 p-3 text-[13px] font-semibold text-[var(--alert)]">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Bu vaxtda {p.name.split(' ')[0]}ın görüşu var — başqa saat seç.
              </p>
            )}

            <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">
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
              disabled={!canConfirm}
              className={cn(
                'mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-[14px] font-semibold transition-opacity',
                canConfirm
                  ? 'bg-[var(--deep)] text-[var(--deep-ink)] hover:opacity-90'
                  : 'cursor-not-allowed bg-[var(--raised)] text-[var(--muted)]'
              )}
            >
              <CalendarCheck className="size-4" aria-hidden="true" />
              {canConfirm ? `Təsdiqlə — ${p.price} ₼` : 'Tarix və saat seç'}
            </button>
          </div>
        )}
      </div>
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
        sub="Sertifikatlı mütəxəssislər — manual saat seçimi ilə seans ayır"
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
            <PsixoloqCard key={p.id} p={p} hasSession={upcomingIds.has(p.id)} allSessions={sessions} />
          ))}
        </div>
      ) : (
        <div className="rounded-[16px] bg-[var(--tint)] p-5 text-center text-[14px] text-[var(--muted)]">
          Bu filtrə uyğun psixoloq tapılmadı — axtarışı dəyiş.
        </div>
      )}

      <TipNote>
        Hər psixoloqun dolu saatları kartda göstərilir — toqquşma olmasın deyə sistem seçilən vaxtı
        avtomatik yoxlayır. İlk görüşdə mövzunu &quot;İlk görüş&quot; saxla.
      </TipNote>
    </div>
  )
}
