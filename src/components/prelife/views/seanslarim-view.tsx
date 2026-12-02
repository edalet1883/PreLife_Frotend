'use client'

import { useMemo, useState } from 'react'
import {
  CalendarCheck, CalendarX2, Clock, ListChecks, NotebookPen, Plus,
  Trash2, User, Video,
} from 'lucide-react'
import { ViewHeader, SectionHead, TipNote } from '@/components/prelife/view-shell'
import { dateKey, usePreLife, type SessionEntry } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr']
const WD_FULL = ['bazar', 'bazar ertəsi', 'çərşənbə axşamı', 'çərşənbə', 'cümə axşamı', 'cümə', 'şənbə']

/** yyyy-mm-dd → "12 yanvar, bazar ertəsi" */
function prettyDate(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return `${d} ${MONTHS[m - 1]}, ${WD_FULL[dt.getDay()]}`
}

/** Bugünə neçə gün qalıb */
function daysLeft(key: string): number {
  const [y, m, d] = key.split('-').map(Number)
  const target = new Date(y, m - 1, d).getTime()
  const today = new Date()
  const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  return Math.round((target - t0) / 86400000)
}

/** Seansa qalan vaxt — "2 gün 4 saat" / "4 saat 12 dəq" / "35 dəq" */
function timeUntil(date: string, time: string): string {
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = time.split(':').map(Number)
  const target = new Date(y, m - 1, d, hh, mm).getTime()
  const diff = target - Date.now()
  if (diff <= 0) return 'başlayır'
  const mins = Math.floor(diff / 60000)
  const dLeft = Math.floor(mins / 1440)
  const hLeft = Math.floor((mins % 1440) / 60)
  const mLeft = mins % 60
  if (dLeft > 0) return `${dLeft} gün ${hLeft} saat`
  if (hLeft > 0) return `${hLeft} saat ${mLeft} dəq`
  return `${mLeft} dəqiqə`
}

type Tab = 'upcoming' | 'past' | 'cancelled'

/** Görüşə hazırlıq yoxlaması — statik məsləhət addımları */
const PREP_STEPS: { title: string; desc: string }[] = [
  {
    title: 'Sakit, kimsəsiz otaq tap',
    desc: 'Qulaqlıq, kamera, stabil internet — 50 dəqiqəni heç kəs bölməsin.',
  },
  {
    title: 'Gündəliyindən 3 qeyd seç',
    desc: 'Bu həftə ən çox yerdən çıxan 3 anı qeyd et — seansda birbaşa işə düşürsün.',
  },
  {
    title: 'Nəticə cümləsi yaz',
    desc: '"Bu görüşün sonunda nə dəyişmək istəyirəm?" — bir cümlə kifayətdir.',
  },
  {
    title: '5 dəqiqə əvvəl nəfəs al',
    desc: 'Box nəfəsi 4 dövr — görüşə toplanmış başlayırsan, yəni daha dərin iş.',
  },
]

function SessionCard({
  s,
  past,
  onCancel,
  onStart,
  confirming,
  onAskCancel,
  onNoteChange,
}: {
  s: SessionEntry
  past: boolean
  onCancel: () => void
  onStart: () => void
  confirming: boolean
  onAskCancel: () => void
  onNoteChange: (note: string) => void
}) {
  const left = daysLeft(s.date)
  const [noteOpen, setNoteOpen] = useState(false)

  return (
    <article className="pl-card flex flex-col p-5 sm:flex-row sm:items-center">
      {/* Tarix bloku */}
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div
          className={cn(
            'flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-[16px]',
            s.status === 'cancelled'
              ? 'bg-[var(--tint)] text-[var(--muted)]'
              : 'bg-[var(--deep)] text-[var(--deep-ink)]'
          )}
        >
          <span className="text-lg font-bold leading-none">{Number(s.date.split('-')[2])}</span>
          <span className="mt-0.5 text-[10.5px] font-semibold uppercase">{MONTHS[Number(s.date.split('-')[1]) - 1]}</span>
        </div>
        <div className="min-w-0">
          <p className="truncate text-[14.5px] font-semibold text-[var(--ink)]">{s.psixolog}</p>
          <p className="truncate text-[12.5px] text-[var(--muted)]">{s.role}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[var(--muted)]">
            <span className="flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden="true" />
              {s.time}
            </span>
            <span className="flex items-center gap-1">
              <User className="size-3.5" aria-hidden="true" />
              {s.topic}
            </span>
          </div>
        </div>
      </div>

      {/* Sağ tərəf: status + hərəkətlər */}
      <div className="mt-4 flex items-center justify-between gap-3 sm:mt-0 sm:flex-col sm:items-end">
        <div className="flex items-center gap-2">
          <span className="text-[15px] font-bold text-[var(--accent-text)]">{s.price} ₼</span>
          {s.status === 'cancelled' ? (
            <span className="tag">Ləğv edilib</span>
          ) : past ? (
            <span className="tag">Keçib</span>
          ) : left === 0 ? (
            <span className="tag border-[var(--accent)] text-[var(--accent-text)]">Bu gün</span>
          ) : (
            <span className="tag">{left} gün qalıb</span>
          )}
        </div>
        {s.status === 'upcoming' && !past && (
          <div className="flex items-center gap-2">
            {confirming ? (
              <>
                <button
                  type="button"
                  onClick={onCancel}
                  className="rounded-full border border-[var(--alert)] px-3.5 py-1.5 text-[12px] font-semibold text-[var(--alert)] transition-colors hover:bg-[var(--alert)]/10"
                >
                  Bəli, ləğv et
                </button>
                <button
                  type="button"
                  onClick={onAskCancel}
                  className="rounded-full border border-[var(--line-strong)] px-3.5 py-1.5 text-[12px] font-semibold"
                >
                  Xeyr
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setNoteOpen((v) => !v)}
                  aria-expanded={noteOpen}
                  aria-label="Seans qeydini aç"
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line-strong)] transition-colors',
                    noteOpen || s.note
                      ? 'border-[var(--accent)] text-[var(--accent-text)]'
                      : 'text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent-text)]'
                  )}
                >
                  <NotebookPen className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onStart}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-3.5 py-1.5 text-[12px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
                >
                  <Video className="size-3.5" aria-hidden="true" />
                  Seansı başla
                </button>
                <button
                  type="button"
                  onClick={onAskCancel}
                  aria-label={`${s.psixolog} seansını ləğv et`}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line-strong)] text-[var(--muted)] transition-colors hover:border-[var(--alert)] hover:text-[var(--alert)]"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Seans qeydi — yalnız gələcək seanslarda açılır */}
      {noteOpen && s.status === 'upcoming' && (
        <div className="mt-3 w-full border-t border-[var(--line)] pt-3 sm:mt-4">
          <label className="flex flex-col gap-1.5">
            <span className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--muted)]">
              <NotebookPen className="size-3.5" aria-hidden="true" />
              Bu seansda nə danışmaq istəyirsən?
            </span>
            <textarea
              value={s.note ?? ''}
              onChange={(e) => onNoteChange(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Qısa qeyd: vacib anlar, suallar, nə dəyişmək istəyirsən..."
              aria-label="Seans qeydi"
              className="w-full resize-none rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-[13px] leading-relaxed outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
            />
          </label>
          <p className="mt-1 text-right text-[11px] text-[var(--muted)]">
            {(s.note ?? '').length} / 500 · avtomatik yadda saxlanılır
          </p>
        </div>
      )}
    </article>
  )
}

export default function SeanslarimView() {
  const { toast } = useToast()
  const sessions = usePreLife((s) => s.sessions)
  const cancelSession = usePreLife((s) => s.cancelSession)
  const updateSession = usePreLife((s) => s.updateSession)
  const setView = usePreLife((s) => s.setView)
  const [tab, setTab] = useState<Tab>('upcoming')
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const today = dateKey()

  const { upcoming, past, cancelled } = useMemo(() => {
    const up: SessionEntry[] = []
    const pa: SessionEntry[] = []
    const ca: SessionEntry[] = []
    for (const s of sessions) {
      if (s.status === 'cancelled') ca.push(s)
      else if (s.date >= today) up.push(s)
      else pa.push(s)
    }
    const byDate = (a: SessionEntry, b: SessionEntry) =>
      a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date)
    return { upcoming: up.sort(byDate), past: pa.sort(byDate).reverse(), cancelled: ca.sort(byDate).reverse() }
  }, [sessions, today])

  const spent = sessions.filter((s) => s.status !== 'cancelled').reduce((a, s) => a + s.price, 0)
  const done = past.length
  const list = tab === 'upcoming' ? upcoming : tab === 'past' ? past : cancelled

  /** Növbəti seans — ən yaxın tarixli gələcək görüş */
  const next = upcoming[0] ?? null

  const TABS: { id: Tab; label: string; count: number }[] = [
    { id: 'upcoming', label: 'Gələcək', count: upcoming.length },
    { id: 'past', label: 'Keçmiş', count: past.length },
    { id: 'cancelled', label: 'Ləğv', count: cancelled.length },
  ]

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Mind · Seanslarım"
        title="Seanslarım"
        sub="Gələcək və keçmiş psixoloq görüşlərin — bir yerdə"
        right={
          <button
            type="button"
            onClick={() => setView('psixoloqlar')}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--deep)] px-4 py-2 text-[13px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
          >
            <Plus className="size-4" aria-hidden="true" />
            Yeni seans
          </button>
        }
      />

      {/* Statistika — 4 kart */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{upcoming.length}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Gələcək</p>
        </div>
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{done}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Keçib</p>
        </div>
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{sessions.length}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Ümumi</p>
        </div>
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{spent} ₼</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Cəmi xərc</p>
        </div>
      </div>

      {/* Növbəti seans — böyük kart */}
      {next && (
        <section className="pl-card mt-6 overflow-hidden p-0" aria-label="Növbəti seans">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--deep)] px-5 py-3 text-[var(--deep-ink)]">
            <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-wide">
              <CalendarCheck className="size-4" aria-hidden="true" />
              Növbəti seans
            </p>
            <p className="rounded-full bg-white/15 px-3 py-1 text-[12.5px] font-bold">
              {timeUntil(next.date, next.time)} qalıb
            </p>
          </div>
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="text-[17px] font-semibold text-[var(--ink)]">{next.psixolog}</p>
              <p className="mt-0.5 text-[13px] text-[var(--muted)]">{next.role}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-[var(--muted)]">
                <span className="flex items-center gap-1.5">
                  <CalendarCheck className="size-4 text-[var(--accent)]" aria-hidden="true" />
                  {prettyDate(next.date)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="size-4 text-[var(--accent)]" aria-hidden="true" />
                  {next.time} · ~50 dəq
                </span>
                <span className="flex items-center gap-1.5">
                  <User className="size-4 text-[var(--accent)]" aria-hidden="true" />
                  {next.topic}
                </span>
              </div>
              {next.note && (
                <p className="mt-3 rounded-[12px] bg-[var(--tint)] p-3 text-[12.5px] leading-relaxed text-[var(--muted)]">
                  <span className="font-semibold text-[var(--ink)]">Qeydin: </span>
                  {next.note}
                </p>
              )}
            </div>
            <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
              <button
                type="button"
                onClick={() =>
                  toast({
                    title: 'Söhbət otağı açılır...',
                    description: `${next.psixolog} · seans ${next.time}-da başlayır (demo)`,
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--deep)] px-5 py-2.5 text-[13px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
              >
                <Video className="size-4" aria-hidden="true" />
                Seansı başla
              </button>
              <span className="text-center text-[15px] font-bold text-[var(--accent-text)] sm:text-right">
                {next.price} ₼
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Görüşə hazırlıq */}
      <SectionHead eyebrow="Görüşə hazırlaş" title="50 dəqiqədən maksimum almaq üçün" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {PREP_STEPS.map((st, i) => (
          <div key={st.title} className="pl-card flex items-start gap-3.5 p-4">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-[13px] font-bold text-[var(--accent-text)]"
              aria-hidden="true"
            >
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="text-[13.5px] font-semibold">{st.title}</p>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-[var(--muted)]">{st.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Seans siyahısı */}
      <SectionHead eyebrow="Tarixçə" title="Bütün görüşlərin" />
      <div className="flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button key={t.id} type="button" className="filter" data-active={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label} · {t.count}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {list.length > 0 ? (
          list.map((s) => (
            <div key={s.id}>
              <p className="mb-1.5 text-[12px] font-semibold text-[var(--muted)]">{prettyDate(s.date)}</p>
              <SessionCard
                s={s}
                past={tab === 'past'}
                confirming={confirmId === s.id}
                onAskCancel={() => setConfirmId(confirmId === s.id ? null : s.id)}
                onCancel={() => {
                  cancelSession(s.id)
                  setConfirmId(null)
                  toast({ title: 'Seans ləğv edildi', description: `${s.psixolog} · ${s.date} ${s.time}` })
                }}
                onStart={() =>
                  toast({
                    title: 'Söhbət otağı açılır...',
                    description: `${s.psixolog} · seans ${s.time}-da başlayır (demo)`,
                  })
                }
                onNoteChange={(note) => updateSession(s.id, { note })}
              />
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-[16px] bg-[var(--tint)] p-8 text-center">
            <CalendarX2 className="size-8 text-[var(--muted)]" aria-hidden="true" />
            <p className="max-w-sm text-[13px] text-[var(--muted)]">
              {tab === 'upcoming'
                ? 'Gələcək seansın yoxdur — psixoloq seç və ilk görüşü ayır.'
                : tab === 'past'
                  ? 'Keçmiş seans hələ yoxdur.'
                  : 'Ləğv edilmiş seans yoxdur.'}
            </p>
            {tab === 'upcoming' && (
              <button
                type="button"
                onClick={() => setView('psixoloqlar')}
                className="rounded-full bg-[var(--deep)] px-5 py-2 text-[13px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
              >
                Psixoloq seç
              </button>
            )}
          </div>
        )}
      </div>

      <TipNote>
        <ListChecks className="mr-1 inline size-3.5" aria-hidden="true" />
        Seans kartlarındakı qeyd düyməsi ilə hər görüş üçün &quot;nə danışacaqsan&quot; yaz — vaxt
        gələndə hamısı yadda olacaq. Seans saatından 10 dəqiqə əvvəl &quot;Seansı başla&quot;
        aktivləşir.
      </TipNote>
    </div>
  )
}
