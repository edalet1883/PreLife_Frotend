'use client'

// Seanslarım — istifadəçinin ÖZ görüşləri (serverdən, /api/my/sessions).
//   • Yalnız giriş etmiş istifadəçinin görüşləri — GİZLİLİK serverdə təmin olunur.
//   • Psixoloq SEANSI + dietoloq GÖRÜŞÜ (kind: "psy" | "diet") birlikdə görünür.
//   • Statuslar: gözləyir / qəbul edilib / ləğv edilib / bitib.
//   • Ləğv: yalnız görüşə ≥24 saat qalıbsa (onay pəncərəsi ilə) — mütəxəssisə bildiriş gedir.
//   • Qəbul edilən görüşü Google Takvimə əlavə et linki.

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarCheck, CalendarX2, Clock, ExternalLink, ListChecks, Loader2, Plus,
  TriangleAlert, User, Video, MapPin,
} from 'lucide-react'
import { ViewHeader, TipNote } from '@/components/prelife/view-shell'
import { InitialsAvatar } from '@/components/prelife/initials-avatar'
import { dateKey, usePreLife } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

// ---------- API növləri ----------

interface MySession {
  id: string
  kind: string // "psy" | "diet"
  date: string
  time: string
  topic: string
  note: string | null
  price: number
  format: string
  status: 'pending' | 'accepted' | 'cancelled' | 'done'
  createdAt: string
  psyId: string
  psyName: string
  psyPhoto: string
  psyTitle: string
  /** Görüş müddəti (mütəxəssisin profilindən) */
  durationMin: number
}

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr']

function prettyDate(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]}, ${y}`
}

/** "2026-12-26", "14:00" → gələcək vaxta neçə saat qalıb */
function hoursLeft(date: string, time: string): number {
  const [y, m, d] = date.split('-').map(Number)
  const [h, mi] = time.split(':').map(Number)
  return (new Date(y, m - 1, d, h, mi).getTime() - Date.now()) / 3600000
}

/** Google Takvim linki — qəbul edilmiş seansı bir kliklə əlavə et */
function gcalUrl(s: MySession): string {
  // Yerli vaxtla başlanğıc/bitmə — müddət psixoloqun profilindən götürülür
  const [y, m, d] = s.date.split('-').map(Number)
  const [h, mi] = s.time.split(':').map(Number)
  const start = new Date(y, m - 1, d, h, mi)
  const end = new Date(start.getTime() + (s.durationMin || 50) * 60000)
  const p = (x: number) => String(x).padStart(2, '0')
  const fmt = (dt: Date) => `${dt.getFullYear()}${p(dt.getMonth() + 1)}${p(dt.getDate())}T${p(dt.getHours())}${p(dt.getMinutes())}00`
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${s.kind === 'diet' ? 'Görüş' : 'Seans'}: ${s.psyName} — ${s.topic}`,
    dates: `${fmt(start)}/${fmt(end)}`,
    details: `PreLife ${s.kind === 'diet' ? 'görüşü' : 'seansı'}. ${s.kind === 'diet' ? 'Dietoloq' : 'Psixoloq'}: ${s.psyName} (${s.psyTitle}). Format: ${s.format === 'online' ? 'online' : 'yüz üzə'}. Qiymət: ${s.price} ₼`,
    location: s.format === 'online' ? 'Online' : 'PreLife ofis',
  })
  return `https://calendar.google.com/calendar/render?${params}`
}

const STATUS_LABEL: Record<MySession['status'], string> = {
  pending: 'Gözləyir', accepted: 'Təsdiqləndi', cancelled: 'Ləğv edildi', done: 'Bitdi',
}
const STATUS_TONE: Record<MySession['status'], string> = {
  pending: 'border-[var(--line-strong)] bg-[var(--tint)] text-[var(--muted)]',
  accepted: 'border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]',
  cancelled: 'border-[var(--alert)]/40 bg-[var(--alert)]/10 text-[var(--alert)]',
  done: 'border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]',
}

// ---------- Seans kartı ----------

function SessionCard({ s, onCancel, busy }: { s: MySession; onCancel: (s: MySession) => void; busy: boolean }) {
  const left = hoursLeft(s.date, s.time)
  const canCancel = (s.status === 'pending' || s.status === 'accepted') && left >= 24
  const isUpcoming = (s.status === 'pending' || s.status === 'accepted') && left > 0

  return (
    <article className="pl-card p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        {/* Portret — şəkil yoxdursa baş hərflər */}
        {s.psyPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.psyPhoto} alt="" aria-hidden="true"
            className="size-16 shrink-0 rounded-[14px] object-cover object-top" />
        ) : (
          <InitialsAvatar name={s.psyName} size="lg" className="!h-16 !w-16 rounded-[14px]" />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[16px] font-semibold text-[var(--ink)]">{s.psyName}</p>
            <span className={cn('tag shrink-0', STATUS_TONE[s.status])}>{STATUS_LABEL[s.status]}</span>
            {s.kind === 'diet' && (
              <span className="tag shrink-0 border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]">Diet görüşü</span>
            )}
            <span className="tag shrink-0 border-[var(--line-strong)] text-[var(--muted)]">
              {s.format === 'online' ? (
                <><Video className="mr-1 inline size-3" aria-hidden="true" />Online</>
              ) : (
                <><MapPin className="mr-1 inline size-3" aria-hidden="true" />Yüz üzə</>
              )}
            </span>
          </div>
          <p className="mt-0.5 text-[13px] text-[var(--muted)]">{s.psyTitle}</p>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[14px] text-[var(--muted)]">
            <span className="flex items-center gap-1.5">
              <CalendarCheck className="size-4 text-[var(--accent)]" aria-hidden="true" />
              {prettyDate(s.date)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="size-4 text-[var(--accent)]" aria-hidden="true" />
              {s.time} · ~{s.durationMin || 50} dəq
            </span>
            <span className="flex items-center gap-1.5">
              <User className="size-4 text-[var(--accent)]" aria-hidden="true" />
              {s.topic}
            </span>
            <span className="font-bold text-[var(--ink)]">{s.price} ₼</span>
          </div>

          {s.note && (
            <p className="mt-2.5 rounded-[12px] bg-[var(--tint)] p-3 text-[13px] leading-relaxed text-[var(--muted)]">
              <span className="font-semibold text-[var(--ink)]">Qeydin: </span>{s.note}
            </p>
          )}

          {isUpcoming && (
            <p className={cn('mt-2.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-bold',
              left < 2 ? 'bg-[var(--alert)]/10 text-[var(--alert)]' : 'bg-[var(--accent)]/10 text-[var(--accent-text)]')}>
              <TriangleAlert className="size-3.5" aria-hidden="true" />
              {left >= 24
                ? `${Math.floor(left)} saat qalıb — ləğv etmək mümkündür`
                : left >= 1
                ? `${Math.floor(left)} saat qalıb — ləğv müddəti bitib`
                : `${Math.max(0, Math.floor(left * 60))} dəq qalıb`}
            </p>
          )}

          {/* Əməliyyatlar */}
          <div className="mt-3.5 flex flex-wrap gap-2">
            {s.status === 'accepted' && isUpcoming && (
              <a href={gcalUrl(s)} target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-4 py-2 text-[13px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90">
                <ExternalLink className="size-3.5" aria-hidden="true" /> Google Takvimə əlavə et
              </a>
            )}
            {canCancel && (
              <button type="button" disabled={busy} onClick={() => onCancel(s)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--raised)] px-4 py-2 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--alert)] disabled:opacity-50">
                {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <CalendarX2 className="size-3.5" aria-hidden="true" />}
                Ləğv et
              </button>
            )}
            {left < 24 && left > 0 && (s.status === 'pending' || s.status === 'accepted') && (
              <p className="text-[12px] text-[var(--muted)]">Ləğv etmək üçün 24 saat qaydası keçilib — psixoloqla əlaqə saxlayın.</p>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

// ---------- Əsas görünüş ----------

export default function SeanslarimView() {
  const { toast } = useToast()
  const authToken = usePreLife((s) => s.authToken)
  const authUser = usePreLife((s) => s.authUser)
  const setView = usePreLife((s) => s.setView)
  const [sessions, setSessions] = useState<MySession[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'upcoming' | 'past' | 'cancelled'>('upcoming')
  const [cancelAsk, setCancelAsk] = useState<MySession | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!authToken) { setLoading(false); return }
    setLoading(true)
    try {
      const r = await fetch('/api/my/sessions', { headers: { Authorization: `Bearer ${authToken}` }, cache: 'no-store' })
      const j = await r.json()
      if (r.ok) setSessions(j.sessions ?? [])
    } finally {
      setLoading(false)
    }
  }, [authToken])

  useEffect(() => { load() }, [load])

  const doCancel = async () => {
    if (!cancelAsk || !authToken) return
    setBusyId(cancelAsk.id)
    try {
      const r = await fetch('/api/my/sessions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ id: cancelAsk.id, action: 'cancel' }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Ləğv edilmedi')
      toast({ title: 'Seans ləğv edildi', description: 'Psixoloqa bildiriş göndərildi.' })
      setCancelAsk(null)
      await load()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    } finally {
      setBusyId(null)
    }
  }

  const today = dateKey()
  const { upcoming, past, cancelled } = useMemo(() => {
    const up: MySession[] = []
    const pa: MySession[] = []
    const ca: MySession[] = []
    for (const s of sessions) {
      if (s.status === 'cancelled') ca.push(s)
      else if (s.status === 'done' || s.date < today) pa.push(s)
      else up.push(s)
    }
    const byDate = (a: MySession, b: MySession) => a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date)
    return { upcoming: up.sort(byDate), past: pa.sort(byDate).reverse(), cancelled: ca.sort(byDate).reverse() }
  }, [sessions, today])

  const spent = sessions.filter((s) => s.status === 'done').reduce((a, s) => a + s.price, 0)
  const list = tab === 'upcoming' ? upcoming : tab === 'past' ? past : cancelled
  const next = upcoming[0] ?? null

  // Giriş edilməyibsə
  if (!authUser || !authToken) {
    return (
      <div>
        <ViewHeader eyebrow="PreLife Mind · Seanslarım" title="Seanslarım" sub="Gələcək və keçmiş görüşlərin" />
        <div className="pl-card mx-auto max-w-[440px] p-6 text-center">
          <ListChecks className="mx-auto size-8 text-[var(--muted)]" aria-hidden="true" />
          <p className="mt-3 text-[15px] font-bold">Giriş edin</p>
          <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">
            Seanslarınızı görmək üçün hesabınıza giriş edin — bronlar hesabınıza bağlıdır.
          </p>
          <button type="button" onClick={() => setView('psixoloqlar')}
            className="mt-4 rounded-full bg-[var(--deep)] px-5 py-2.5 text-[13.5px] font-semibold text-[var(--deep-ink)]">
            Psixoloqlara bax
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Mind · Seanslarım"
        title="Seanslarım"
        sub="Gələcək və keçmiş psixoloq görüşlərin — bir yerdə"
        right={
          <button type="button" onClick={() => setView('psixoloqlar')}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--deep)] px-4 py-2 text-[14px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90">
            <Plus className="size-4" aria-hidden="true" />
            Yeni seans
          </button>
        }
      />

      {/* Statistika */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['Gələcək', upcoming.length], ['Keçib / Bitib', past.length],
          ['Ləğv', cancelled.length], ['Bitmişə xərc', `${spent} ₼`],
        ].map(([l, v]) => (
          <div key={String(l)} className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
            <p className="text-2xl font-bold text-[var(--accent-text)]">{v}</p>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">{l}</p>
          </div>
        ))}
      </div>

      {/* Növbəti seans */}
      {next && (
        <section className="pl-card mt-6 overflow-hidden p-0" aria-label="Növbəti seans">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--deep)] px-5 py-3 text-[var(--deep-ink)]">
            <p className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-wide">
              <CalendarCheck className="size-4" aria-hidden="true" />
              Növbəti seans
            </p>
            <p className="rounded-full bg-white/15 px-3 py-1 text-[13.5px] font-bold">
              {next.date === today ? 'bugün' : prettyDate(next.date)} · {next.time}
            </p>
          </div>
          <div className="p-5">
            <p className="text-[17px] font-semibold text-[var(--ink)]">{next.psyName}</p>
            <p className="text-[13.5px] text-[var(--muted)]">{next.psyTitle} · {next.topic} · {next.price} ₼</p>
            {next.status === 'accepted' && (
              <a href={gcalUrl(next)} target="_blank" rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/12 px-4 py-2 text-[13px] font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent)]/20">
                <ExternalLink className="size-3.5" aria-hidden="true" /> Google Takvimə əlavə et
              </a>
            )}
          </div>
        </section>
      )}

      {/* Tablar */}
      <div className="mt-6 flex flex-wrap gap-1.5">
        {([
          ['upcoming', `Gələcək (${upcoming.length})`],
          ['past', `Keçmiş (${past.length})`],
          ['cancelled', `Ləğv (${cancelled.length})`],
        ] as const).map(([k, l]) => (
          <button key={k} type="button" className="filter" data-active={tab === k} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {/* Siyahı */}
      <div className="mt-4 space-y-3">
        {loading && <div className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">Yüklənir...</div>}
        {!loading && list.length === 0 && (
          <div className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">
            {tab === 'upcoming' ? 'Gələcək seansın yoxdur — psixoloqlardan bron et.' : 'Bu siyahıda seans yoxdur.'}
          </div>
        )}
        {list.map((s) => (
          <SessionCard key={s.id} s={s} onCancel={setCancelAsk} busy={busyId === s.id} />
        ))}
      </div>

      {/* Ləğv onayı */}
      {cancelAsk && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Seansın ləğvi">
          <div className="absolute inset-0 bg-black/55 backdrop-blur-[6px]" onClick={() => setCancelAsk(null)} aria-hidden="true" />
          <div className="pl-modal-pop relative z-10 w-full max-w-[420px] rounded-[20px] border border-[var(--line)] bg-[var(--bg)] p-6 shadow-2xl">
            <p className="text-[16px] font-bold text-[var(--ink)]">Seansı ləğv et?</p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--muted)]">
              {cancelAsk.psyName} · {prettyDate(cancelAsk.date)} {cancelAsk.time}. Psixoloqa ləğv bildirişi gedəcək.
              Seansa 24 saatdan çox qalıb, ona görə ləğv mümkündür.
            </p>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setCancelAsk(null)}
                className="flex-1 rounded-full bg-[var(--raised)] py-2.5 text-[13.5px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]">
                İmtina
              </button>
              <button type="button" disabled={busyId !== null} onClick={doCancel}
                className="flex-1 rounded-full bg-[var(--alert)] py-2.5 text-[13.5px] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50">
                {busyId ? <Loader2 className="mx-auto size-4 animate-spin" /> : 'Ləğv et'}
              </button>
            </div>
          </div>
        </div>
      )}

      <TipNote>
        Seansı yalnız <span className="font-semibold">24 saat və ya daha çox</span> qalıbsa ləğv edə bilərsiniz.
        Psixoloq tərəfindən ləğv edilən seans haqqında bildiriş alacaqsınız.
      </TipNote>
    </div>
  )
}
