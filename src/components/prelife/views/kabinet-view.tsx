'use client'

// Kabinet — mütəxəssisin (psixoloq / dietoloq) şəxsi iş paneli.
// Hər mütəxəssis YALNIZ özünə gələn seansları görür:
//   • Gələn istəklər (pending) — qəbul / rədd
//   • Təsdiqlənmiş seanslar (accepted) — ləğv / "bitdi"
//   • Dolu vaxt idarəsi (manual blok)
//   • Statistika: bu gün / həftə / ay / il üzrə qəbul, rədd, ləğv, bitmiş
//   • Dəyişiklik jurnalı — hər əməliyyat qeyd olunur
// Ümumi admin yoxdur: real həyatdakı kimi hər kəs öz işini görür.

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  BadgeCheck, Ban, Bell, CalendarCheck, CalendarClock, CalendarX2, Check,
  ChevronRight, Clock, History, LockKeyhole, LogOut, Mail, Plus, RefreshCw,
  Trash2, TrendingUp, UserRound, Wallet,
} from 'lucide-react'
import { ViewHeader, SectionHead, TipNote } from '@/components/prelife/view-shell'
import { dateKey, usePreLife, type KabinetUser } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

// ---------- API növləri (serverdən gələn forma) ----------

interface SSession {
  id: string
  specialistId: string
  clientName: string
  clientEmail: string
  clientPhone?: string | null
  date: string
  time: string
  topic: string
  note?: string | null
  price: number
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled' | 'done'
  createdAt: string
  decidedAt?: string | null
  doneAt?: string | null
  cancelReason?: string | null
}

interface SStats {
  today: { date: string; busy: string[]; free: boolean; upcomingToday: number }
  ranges: Record<'day' | 'week' | 'month' | 'year', { total: number; accepted: number; pending: number; rejected: number; cancelled: number; done: number }>
  totals: { all: number; accepted: number; pending: number; rejected: number; cancelled: number; done: number; upcoming: unknown[]; earnings: number }
}

interface SLog {
  id: string
  action: string
  detail: string
  createdAt: string
}

// ---------- Köməkçilər ----------

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr']

function prettyDate(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}`
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function prettyWhen(iso: string): string {
  const dt = new Date(iso)
  return `${dt.getDate()} ${MONTHS[dt.getMonth()]}, ${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`
}

const STATUS_LABEL: Record<SSession['status'], string> = {
  pending: 'Gözləyir',
  accepted: 'Təsdiqli',
  rejected: 'Rədd',
  cancelled: 'Ləğv',
  done: 'Bitdi',
}

const LOG_LABEL: Record<string, string> = {
  session_new: 'Yeni bron',
  accepted: 'Qəbul',
  rejected: 'Rədd',
  cancelled: 'Ləğv',
  done: 'Bitdi',
  blocked_add: 'Dolu vaxt',
  blocked_remove: 'Blok silindi',
}

const LOG_ICON: Record<string, string> = {
  session_new: '🆕',
  accepted: '✅',
  rejected: '❌',
  cancelled: '🚫',
  done: '🏁',
  blocked_add: '🔒',
  blocked_remove: '🔓',
}

const RANGE_LABEL: Record<'day' | 'week' | 'month' | 'year', string> = {
  day: 'Bugün',
  week: '7 gün',
  month: '30 gün',
  year: 'İl',
}

// ---------- Giriş kartı ----------

function LoginCard() {
  const kabinetLogin = usePreLife((s) => s.kabinetLogin)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { toast } = useToast()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const r = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Giriş alınmadı')
      kabinetLogin(j.me, j.token)
      toast({ title: `Xoş gəlmişsiniz, ${j.me.name.split(' ')[0]}!`, description: 'Kabinetiniz açıldır — gələn seanslarınız aşağıdadır.' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Giriş alınmadı')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-[440px]">
      <div className="pl-card overflow-hidden">
        <div className="border-b border-[var(--line)] bg-[var(--tint)] px-6 py-5 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[var(--deep)] text-[var(--deep-ink)]">
            <LockKeyhole className="size-5" aria-hidden="true" />
          </div>
          <h2 className="mt-3 text-[18px] font-bold text-[var(--ink)]">Mütəxəssis kabineti</h2>
          <p className="mt-1 text-[13px] text-[var(--muted)]">
            Hər mütəxəssis yalnız öz seanslarını görür — giriş e-poçtunuzla davam edin.
          </p>
        </div>
        <form onSubmit={submit} className="space-y-3.5 p-6">
          <div>
            <label htmlFor="k-email" className="mb-1.5 block text-[12.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
              E-poçt
            </label>
            <input
              id="k-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aysu.psix@gmail.com"
              className="w-full rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[15px] outline-none transition-colors focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label htmlFor="k-pass" className="mb-1.5 block text-[12.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
              Parol
            </label>
            <input
              id="k-pass"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••"
              className="w-full rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[15px] outline-none transition-colors focus:border-[var(--accent)]"
            />
          </div>
          {error && (
            <p className="rounded-[10px] bg-[var(--alert)]/10 px-3 py-2 text-[13px] font-semibold text-[var(--alert)]">{error}</p>
          )}
          <button
            type="submit"
            disabled={busy}
            className={cn(
              'inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-[14.5px] font-semibold transition-opacity',
              busy ? 'cursor-not-allowed opacity-60' : 'bg-[var(--deep)] text-[var(--deep-ink)] hover:opacity-90'
            )}
          >
            {busy ? 'Yoxlanılır...' : 'Kabinetə daxil ol'}
          </button>
          <p className="pt-1 text-center text-[12.5px] leading-relaxed text-[var(--muted)]">
            Demo: psixoloq üçün <b>aysu.psix@gmail.com</b>, dietoloq üçün <b>nurlan.diets@gmail.com</b> — parol <b>1111</b>.
          </p>
        </form>
      </div>
      <TipNote>
        Kabinetdə siz yalnız özünüzə gələn seansları görürsünüz. Digər mütəxəssislərin
        seansları və məlumatları sizə göstərilmir — hər kəs öz işini özü idarə edir.
      </TipNote>
    </div>
  )
}

// ---------- Statistik kart ----------

function StatCard({ label, value, hint, icon, tone }: { label: string; value: string | number; hint?: string; icon: React.ReactNode; tone?: 'good' | 'bad' | 'neutral' }) {
  return (
    <div className="pl-card flex items-center gap-3.5 p-4">
      <div
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-full',
          tone === 'good' && 'bg-[var(--good)]/12 text-[var(--good)]',
          tone === 'bad' && 'bg-[var(--alert)]/12 text-[var(--alert)]',
          (!tone || tone === 'neutral') && 'bg-[var(--tint)] text-[var(--muted)]'
        )}
        aria-hidden="true"
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">{label}</p>
        <p className="text-[20px] font-bold leading-tight text-[var(--ink)]">{value}</p>
        {hint && <p className="truncate text-[12px] text-[var(--muted)]">{hint}</p>}
      </div>
    </div>
  )
}

// ---------- Seans kartı ----------

function SessionRow({
  s, onDecide, deciding,
}: {
  s: SSession
  onDecide: (id: string, decision: 'accept' | 'reject' | 'cancel' | 'done') => void
  deciding: string | null
}) {
  const isPending = s.status === 'pending'
  const isAccepted = s.status === 'accepted'
  const past = s.status === 'done'
  return (
    <div className={cn('pl-card p-4', (s.status === 'rejected' || s.status === 'cancelled') && 'opacity-70')}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[15px] font-bold text-[var(--ink)]">{s.clientName}</p>
            <span
              className={cn(
                'tag',
                isPending && 'border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]',
                isAccepted && 'border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]',
                s.status === 'rejected' && 'border-[var(--alert)]/40 bg-[var(--alert)]/10 text-[var(--alert)]',
                s.status === 'cancelled' && 'border-[var(--line-strong)] text-[var(--muted)]',
                past && 'border-[var(--line-strong)] text-[var(--muted)]'
              )}
            >
              {STATUS_LABEL[s.status]}
            </span>
          </div>
          <p className="mt-1 text-[13px] text-[var(--muted)]">
            <CalendarClock className="mr-1 inline size-3.5" aria-hidden="true" />
            {prettyDate(s.date)} · {s.time} — {s.topic}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[12.5px] text-[var(--muted)]">
            <Mail className="size-3.5" aria-hidden="true" /> {s.clientEmail}
            {s.price > 0 && <span className="ml-2 font-semibold text-[var(--ink)]">{s.price} ₼</span>}
          </p>
          {s.note && (
            <p className="mt-2 rounded-[10px] bg-[var(--tint)] px-3 py-2 text-[12.5px] italic text-[var(--muted)]">"əvvəlki qeyd: {s.note}"</p>
          )}
          {s.cancelReason && (
            <p className="mt-1 text-[12px] text-[var(--alert)]">səbəb: {s.cancelReason}</p>
          )}
        </div>

        {/* Əməliyyat düymələri — statusa görə */}
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {isPending && (
            <>
              <button
                type="button"
                onClick={() => onDecide(s.id, 'accept')}
                disabled={deciding === s.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--good)]/15 px-3.5 py-1.5 text-[13px] font-bold text-[var(--good)] transition-colors hover:bg-[var(--good)]/25"
              >
                <Check className="size-3.5" aria-hidden="true" /> Qəbul et
              </button>
              <button
                type="button"
                onClick={() => onDecide(s.id, 'reject')}
                disabled={deciding === s.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--alert)]/12 px-3.5 py-1.5 text-[13px] font-bold text-[var(--alert)] transition-colors hover:bg-[var(--alert)]/20"
              >
                <Ban className="size-3.5" aria-hidden="true" /> Rədd et
              </button>
            </>
          )}
          {isAccepted && (
            <>
              <button
                type="button"
                onClick={() => onDecide(s.id, 'done')}
                disabled={deciding === s.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-3.5 py-1.5 text-[13px] font-bold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
              >
                <BadgeCheck className="size-3.5" aria-hidden="true" /> Bitdi
              </button>
              <button
                type="button"
                onClick={() => onDecide(s.id, 'cancel')}
                disabled={deciding === s.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--raised)] px-3.5 py-1.5 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
              >
                <CalendarX2 className="size-3.5" aria-hidden="true" /> Ləğv et
              </button>
            </>
          )}
          {(s.status === 'rejected' || s.status === 'cancelled' || past) && (
            <span className="text-[12px] text-[var(--muted)]">
              {s.decidedAt ? prettyWhen(s.decidedAt) : ''} {s.doneAt ? `· ${prettyWhen(s.doneAt)}` : ''}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// ---------- Əsas panel ----------

function KabinetPanel({ me, token }: { me: KabinetUser; token: string }) {
  const kabinetLogout = usePreLife((s) => s.kabinetLogout)
  const [tab, setTab] = useState<'requests' | 'upcoming' | 'history'>('requests')
  const [sessions, setSessions] = useState<SSession[]>([])
  const [stats, setStats] = useState<SStats | null>(null)
  const [logs, setLogs] = useState<SLog[]>([])
  const [deciding, setDeciding] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [blockDate, setBlockDate] = useState(dateKey())
  const [blockTime, setBlockTime] = useState('')
  const [blockReason, setBlockReason] = useState('')
  const { toast } = useToast()

  const authHeaders = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token])

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      const [rS, rSt, rL] = await Promise.all([
        fetch('/api/sessions', { headers: authHeaders, cache: 'no-store' }),
        fetch('/api/sessions/stats', { headers: authHeaders, cache: 'no-store' }),
        fetch('/api/log', { headers: authHeaders, cache: 'no-store' }),
      ])
      if (rS.ok) setSessions((await rS.json()).sessions ?? [])
      if (rSt.ok) setStats(await rSt.json())
      if (rL.ok) setLogs((await rL.json()).logs ?? [])
    } finally {
      setLoading(false)
    }
  }, [authHeaders])

  useEffect(() => { reload() }, [reload])

  const onDecide = async (id: string, decision: 'accept' | 'reject' | 'cancel' | 'done') => {
    setDeciding(id)
    try {
      const r = await fetch(`/api/sessions/${id}/decide`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ decision }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Əməliyyat alınmadı')
      toast({ title: decision === 'accept' ? 'Seans qəbul edildi' : decision === 'reject' ? 'Seans rədd edildi' : decision === 'cancel' ? 'Seans ləğv edildi' : 'Seans bitdi' })
      await reload()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Əməliyyat alınmadı' })
    } finally {
      setDeciding(null)
    }
  }

  const addBlock = async () => {
    if (!/^\d{2}:\d{2}$/.test(blockTime)) {
      toast({ title: 'Saat yazın', description: 'Məsələn 14:30 — bu vaxt dolu kimi qeyd olunacaq.' })
      return
    }
    try {
      const r = await fetch('/api/busy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ date: blockDate, time: blockTime, reason: blockReason || null }),
      })
      if (!r.ok) throw new Error((await r.json()).error || 'Alınmadı')
      toast({ title: 'Dolu vaxt əlavə edildi', description: `${blockDate} ${blockTime} — müştərilər artıq bu vaxtı seçə bilməyəcək.` })
      setBlockTime('')
      setBlockReason('')
      await reload()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    }
  }

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', headers: authHeaders }).catch(() => {})
    kabinetLogout()
  }

  const today = dateKey()
  const requests = sessions.filter((s) => s.status === 'pending')
  const upcoming = sessions.filter((s) => s.status === 'accepted' && s.date >= today)
  const history = sessions.filter((s) => ['rejected', 'cancelled', 'done'].includes(s.status) || s.status === 'accepted' && s.date < today)
  const range = stats?.ranges

  return (
    <div>
      {/* Başlıq kartı */}
      <div className="pl-card flex flex-wrap items-center gap-4 p-5">
        <img src={me.photo} alt="" aria-hidden="true" className="size-14 shrink-0 rounded-full object-cover object-top" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[18px] font-bold text-[var(--ink)]">{me.name}</h2>
            <span className="tag border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]">{me.title}</span>
          </div>
          <p className="mt-0.5 text-[13px] text-[var(--muted)]">{me.email} · {me.price} ₼ / seans</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--raised)] px-3.5 py-2 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
          >
            <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} aria-hidden="true" /> Yenilə
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--alert)]/12 px-3.5 py-2 text-[13px] font-semibold text-[var(--alert)] transition-colors hover:bg-[var(--alert)]/20"
          >
            <LogOut className="size-3.5" aria-hidden="true" /> Çıxış
          </button>
        </div>
      </div>

      {/* Statistika kartları — bu gün */}
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Yeni istək" value={stats?.totals.pending ?? requests.length} hint="qəbulu gözləyir" icon={<Bell className="size-4" />} tone="neutral" />
        <StatCard label="Təsdiqli" value={stats?.totals.accepted ?? upcoming.length} hint={`${stats?.totals.upcoming?.length ?? 0} gələcək`} icon={<CalendarCheck className="size-4" />} tone="good" />
        <StatCard label="Bugün dolu" value={stats?.today.busy.length ?? 0} hint={stats?.today.free ? 'bugün boşdur' : stats?.today.busy.join(', ')} icon={<Clock className="size-4" />} tone="neutral" />
        <StatCard label="Qazanc (qəbul+bitmiş)" value={`${stats?.totals.earnings ?? 0} ₼`} icon={<Wallet className="size-4" />} tone="good" />
      </div>

      {/* Period statistikası — gün/həftə/ay/il */}
      {range && (
        <div className="mt-4">
          <SectionHead eyebrow="Dövrlər üzrə" title="Qəbul · rədd · ləğv · bitmiş" />
          <div className="pl-card overflow-x-auto p-0">
            <table className="w-full min-w-[560px] text-[13.5px]">
              <thead>
                <tr className="border-b border-[var(--line)] text-left text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
                  <th className="px-4 py-3">Dövr</th>
                  <th className="px-4 py-3">Bron</th>
                  <th className="px-4 py-3 text-[var(--good)]">Qəbul</th>
                  <th className="px-4 py-3 text-[var(--alert)]">Rədd</th>
                  <th className="px-4 py-3">Ləğv</th>
                  <th className="px-4 py-3">Bitdi</th>
                </tr>
              </thead>
              <tbody>
                {(['day', 'week', 'month', 'year'] as const).map((k) => (
                  <tr key={k} className="border-b border-[var(--line)]/60 last:border-0">
                    <td className="px-4 py-3 font-bold text-[var(--ink)]">{RANGE_LABEL[k]}</td>
                    <td className="px-4 py-3 text-[var(--muted)]">{range[k].total}</td>
                    <td className="px-4 py-3 font-semibold text-[var(--good)]">{range[k].accepted}</td>
                    <td className="px-4 py-3 font-semibold text-[var(--alert)]">{range[k].rejected}</td>
                    <td className="px-4 py-3 text-[var(--muted)]">{range[k].cancelled}</td>
                    <td className="px-4 py-3 text-[var(--muted)]">{range[k].done}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Dolu vaxt idarəsi */}
      <div className="mt-4">
        <SectionHead eyebrow="Vaxt idarəsi" title="Dolu saatları əlavə et" />
        <div className="pl-card flex flex-wrap items-end gap-3 p-4">
          <div>
            <label htmlFor="b-date" className="mb-1 block text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Tarix</label>
            <input
              id="b-date" type="date" value={blockDate}
              onChange={(e) => setBlockDate(e.target.value)}
              className="rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label htmlFor="b-time" className="mb-1 block text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Saat</label>
            <input
              id="b-time" type="text" placeholder="14:30" maxLength={5} value={blockTime}
              onChange={(e) => setBlockTime(e.target.value)}
              className="w-[90px] rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-center text-[14px] font-semibold outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div className="min-w-[180px] flex-1">
            <label htmlFor="b-reason" className="mb-1 block text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Səbəb (istəyə görə)</label>
            <input
              id="b-reason" type="text" placeholder="İştirahət / görüş / tətil..." value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              className="w-full rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]"
            />
          </div>
          <button
            type="button"
            onClick={addBlock}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
          >
            <Plus className="size-4" aria-hidden="true" /> Dolu et
          </button>
        </div>
      </div>

      {/* Seans siyahıları */}
      <div className="mt-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" className="filter" data-active={tab === 'requests'} onClick={() => setTab('requests')}>
            Gələn istəklər ({requests.length})
          </button>
          <button type="button" className="filter" data-active={tab === 'upcoming'} onClick={() => setTab('upcoming')}>
            Təsdiqlənmiş ({upcoming.length})
          </button>
          <button type="button" className="filter" data-active={tab === 'history'} onClick={() => setTab('history')}>
            Keçmiş və arxiv ({history.length})
          </button>
        </div>

        <div className="mt-3 space-y-3">
          {loading && <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Yüklənir...</div>}

          {!loading && tab === 'requests' && (requests.length === 0 ? (
            <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">
              Hal-hazırda gözləyən istək yoxdur — yeni bron gələndə burada görünəcək.
            </div>
          ) : requests.map((s) => <SessionRow key={s.id} s={s} onDecide={onDecide} deciding={deciding} />))}

          {!loading && tab === 'upcoming' && (upcoming.length === 0 ? (
            <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Təsdiqlənmiş gələcək seans yoxdur.</div>
          ) : upcoming.map((s) => <SessionRow key={s.id} s={s} onDecide={onDecide} deciding={deciding} />))}

          {!loading && tab === 'history' && (history.length === 0 ? (
            <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Arxiv hələ boşdur.</div>
          ) : history.map((s) => <SessionRow key={s.id} s={s} onDecide={onDecide} deciding={deciding} />))}
        </div>
      </div>

      {/* Dəyişiklik jurnalı */}
      <div className="mt-6">
        <SectionHead eyebrow="Jurnal" title="Bütün dəyişikliklər" />
        <div className="pl-card divide-y divide-[var(--line)]/60">
          {logs.length === 0 ? (
            <p className="p-5 text-center text-[13.5px] text-[var(--muted)]">Hələ dəyişiklik yoxdur.</p>
          ) : (
            logs.slice(0, 20).map((l) => (
              <div key={l.id} className="flex items-start gap-3 px-4 py-3">
                <span className="mt-0.5 shrink-0 text-[15px]" aria-hidden="true">{LOG_ICON[l.action] ?? '•'}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] text-[var(--ink)]">{l.detail}</p>
                  <p className="mt-0.5 text-[11.5px] uppercase tracking-wide text-[var(--muted)]">
                    {LOG_LABEL[l.action] ?? l.action} · {prettyWhen(l.createdAt)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

// ---------- Görünüş ----------

export default function KabinetView() {
  const kabinetUser = usePreLife((s) => s.kabinetUser)
  const kabinetToken = usePreLife((s) => s.kabinetToken)
  const [checked, setChecked] = useState(false)

  // Girişə davam et: saxlanmış token ilə /api/auth/me çağır
  useEffect(() => {
    if (!kabinetToken) { setChecked(true); return }
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${kabinetToken}` }, cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => usePreLife.getState().kabinetLogin(j.me, kabinetToken))
      .catch(() => usePreLife.getState().kabinetLogout())
      .finally(() => setChecked(true))
  }, [kabinetToken])

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife · Mütəxəssis kabineti"
        title="Kabinet"
        sub={kabinetUser ? `${kabinetUser.title} — öz seanslarınıza baxın` : 'Giriş edin və öz seanslarınızı idarə edin'}
      />
      {!checked ? (
        <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Yoxlanılır...</div>
      ) : kabinetUser && kabinetToken ? (
        <KabinetPanel me={kabinetUser} token={kabinetToken} />
      ) : (
        <LoginCard />
      )}
    </div>
  )
}
