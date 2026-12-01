'use client'

import { useMemo, useState } from 'react'
import { CalendarX2, Clock, Plus, Trash2, User, Video } from 'lucide-react'
import { ViewHeader, TipNote } from '@/components/prelife/view-shell'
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

type Tab = 'upcoming' | 'past' | 'cancelled'

function SessionCard({
  s,
  past,
  onCancel,
  onStart,
  confirming,
  onAskCancel,
}: {
  s: SessionEntry
  past: boolean
  onCancel: () => void
  onStart: () => void
  confirming: boolean
  onAskCancel: () => void
}) {
  const left = daysLeft(s.date)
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
    </article>
  )
}

export default function SeanslarimView() {
  const { toast } = useToast()
  const sessions = usePreLife((s) => s.sessions)
  const cancelSession = usePreLife((s) => s.cancelSession)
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
  const list = tab === 'upcoming' ? upcoming : tab === 'past' ? past : cancelled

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

      {/* Statistika */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{upcoming.length}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Gələcək</p>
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

      {/* Tablar */}
      <div className="mt-6 flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button key={t.id} type="button" className="filter" data-active={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label} · {t.count}
          </button>
        ))}
      </div>

      {/* Seans siyahısı */}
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
        Seans saatından 10 dəqiqə əvvəl &quot;Seansı başla&quot; aktivləşir — otaq səni və psixoloqu
        gözləyir.
      </TipNote>
    </div>
  )
}
