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
  BadgeCheck, Ban, Bell, BriefcaseBusiness, CalendarCheck, CalendarClock, CalendarX2, Check,
  ChevronRight, Clock, History, LockKeyhole, LogOut, Mail, Plus, RefreshCw,
  Search, Trash2, TrendingUp, UserRound, Video, Wallet,
  ClipboardList, Loader2, StickyNote,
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

/** Demo hesab — /api/specialists-dən gəlir */
interface SDemoSpecialist {
  id: string
  name: string
  email: string
  role: string
  title: string
  price: number
}

function DemoAccounts() {
  const [list, setList] = useState<SDemoSpecialist[]>([])
  const [failed, setFailed] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  useEffect(() => {
    let alive = true
    setFailed(false)
    fetch('/api/specialists', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => alive && setList(j.specialists ?? []))
      .catch(() => { if (alive) setFailed(true) })
    return () => { alive = false }
  }, [reloadKey])
  // Server xətası: aydın mesaj + "Yenidən cəhd et" düyməsi
  if (failed && list.length === 0) {
    return (
      <div className="pl-card mt-4 p-4">
        <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--alert)]">Demo hesablar yüklənə bilmədi</p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--muted)]">
          Serverlə əlaqə alınmadı. İnternet bağlantınızı yoxlayın və ya bir azdan yenidən cəhd edin —
          hesablar yüklənməsə də, e-poçt və parolunuzu əl ilə yazıb girə bilərsiniz.
        </p>
        <button
          type="button"
          onClick={() => setReloadKey((k) => k + 1)}
          className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--raised)] px-3.5 py-1.5 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
        >
          <RefreshCw className="size-3.5" aria-hidden="true" /> Yenidən cəhd et
        </button>
      </div>
    )
  }
  if (list.length === 0) return null
  const psy = list.filter((s) => s.role === 'psixoloq')
  const diet = list.filter((s) => s.role === 'dietoloq')
  const fill = (email: string) => ({
    email,
    password: '1111',
  })
  return (
    <div className="pl-card mt-4 p-4">
      <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Demo hesablar — kliklə seç, parol 1111</p>
      <div className="mt-2.5 space-y-1.5">
        {[psy, diet].map((group, gi) =>
          group.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                window.dispatchEvent(new CustomEvent('prelife-demo-fill', { detail: fill(s.email) }))
              }}
              className="flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--tint)]"
            >
              <span className="text-[14px]" aria-hidden="true">{gi === 0 ? '🧠' : '🥗'}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-[var(--ink)]">{s.name}</span>
                <span className="block truncate text-[11.5px] text-[var(--muted)]">{s.email}</span>
              </span>
              <span className="shrink-0 text-[11px] font-bold text-[var(--muted)]">1111</span>
            </button>
          ))
        )}
      </div>
    </div>
  )
}

function LoginCard() {
  const kabinetLogin = usePreLife((s) => s.kabinetLogin)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { toast } = useToast()

  // Demo hesab klikinə cavab — e-poçtu avtomatik doldur
  useEffect(() => {
    const onFill = (e: Event) => {
      const d = (e as CustomEvent<{ email: string; password: string }>).detail
      setEmail(d.email)
      setPassword(d.password)
    }
    window.addEventListener('prelife-demo-fill', onFill)
    return () => window.removeEventListener('prelife-demo-fill', onFill)
  }, [])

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

      {/* Demo hesablar — serverdən gəlir, kliklə e-poçt avtomatik seçilir */}
      <DemoAccounts />

      {/* Baş admin girişi */}
      <div className="pl-card mt-4 p-4">
        <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Baş admin</p>
        <button
          type="button"
          onClick={() => {
            setEmail('admin@prelife.az')
            setPassword('1111')
          }}
          className="mt-1.5 flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--tint)]"
        >
          <span className="text-[14px]" aria-hidden="true">👑</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-[var(--ink)]">Baş Admin</span>
            <span className="block truncate text-[11.5px] text-[var(--muted)]">admin@prelife.az — bütün mütəxəssislərin meet hesabları</span>
          </span>
          <span className="shrink-0 text-[11px] font-bold text-[var(--muted)]">1111</span>
        </button>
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

// ---------- Baş admin paneli ----------

interface ARow {
  id: string
  name: string
  email: string
  role: string
  title: string
  photo: string
  price: number
  meetLink: string | null
  stats: { total: number; pending: number; accepted: number; rejected: number; cancelled: number; done: number; earnings: number }
}

// ---------- Boss admin: Vəzifə idarəsi ("Öz İşim" bölməsi üçün) ----------

interface WUpdate {
  id: string
  taskId: string
  specialistId: string
  note?: string | null
  done: boolean
  createdAt: string
  specialist?: { name: string; role: string; photo: string } | null
}

interface WTask {
  id: string
  role: string
  title: string
  description: string
  priority: 'low' | 'normal' | 'high'
  active: boolean
  createdAt: string
  updates: WUpdate[]
}

const W_PRIORITY_LABEL: Record<WTask['priority'], string> = {
  high: 'Yüksək',
  normal: 'Normal',
  low: 'Aşağı',
}

const W_ROLE_LABEL: Record<string, string> = {
  psixoloq: 'Psixoloqlar',
  dietoloq: 'Dietoloqlar',
  all: 'Bütün yetkililər',
}

/** Vəzifə idarəsi — boss admin rollara vəzifə əlavə / sil / redaktə edir */
function TaskManagerPanel({ token, onChanged }: { token: string; onChanged?: () => void }) {
  const [tasks, setTasks] = useState<WTask[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)
  // Yeni vəzifə forması
  const [nRole, setNRole] = useState<'psixoloq' | 'dietoloq' | 'all'>('psixoloq')
  const [nTitle, setNTitle] = useState('')
  const [nDesc, setNDesc] = useState('')
  const [nPriority, setNPriority] = useState<'low' | 'normal' | 'high'>('normal')
  const { toast } = useToast()

  const authHeaders = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token])

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch('/api/admin/tasks', { headers: authHeaders, cache: 'no-store' })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Alınmadı')
      setTasks(j.tasks ?? [])
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    } finally {
      setLoading(false)
    }
  }, [authHeaders, toast])

  useEffect(() => { reload() }, [reload])

  const addTask = async () => {
    if (!nTitle.trim() || !nDesc.trim()) {
      toast({ title: 'Ad və izah yazın', description: 'Vəzifənin nə olduğunu yetkili də bilməlidir.' })
      return
    }
    setBusy('new')
    try {
      const r = await fetch('/api/admin/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ role: nRole, title: nTitle.trim(), description: nDesc.trim(), priority: nPriority }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Alınmadı')
      toast({ title: 'Vəzifə əlavə edildi', description: `"${j.task.title}" — ${W_ROLE_LABEL[j.task.role]} bölməsində görünür` })
      setNTitle('')
      setNDesc('')
      await reload()
      onChanged?.()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    } finally {
      setBusy(null)
    }
  }

  const removeTask = async (t: WTask) => {
    if (!window.confirm(`"${t.title}" vəzifəsi silinsin? Yetkililər artıq görməyəcək.`)) return
    setBusy(t.id)
    try {
      const r = await fetch(`/api/admin/tasks/${t.id}`, { method: 'DELETE', headers: authHeaders })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Alınmadı')
      toast({ title: 'Vəzifə silindi', description: `"${t.title}" yetkililərin bölməsindən götürülür` })
      await reload()
      onChanged?.()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    } finally {
      setBusy(null)
    }
  }

  const activateTask = async (t: WTask) => {
    setBusy(t.id)
    try {
      const r = await fetch(`/api/admin/tasks/${t.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ active: true }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Alınmadı')
      toast({ title: 'Vəzifə bərpa edildi', description: `"${t.title}" yenidən yetkililərə görünür` })
      await reload()
      onChanged?.()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    } finally {
      setBusy(null)
    }
  }

  const active = tasks.filter((t) => t.active)
  const removed = tasks.filter((t) => !t.active)

  return (
    <div className="mt-6">
      <SectionHead eyebrow="Öz İşim bölməsi" title="Vəzifə idarəsi — rollara təyin et" />

      {/* Yeni vəzifə formu */}
      <div className="pl-card p-4 sm:p-5">
        <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Yeni vəzifə</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr]">
          <div>
            <label htmlFor="wt-role" className="mb-1 block text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Hansı rol üçün</label>
            <select
              id="wt-role"
              value={nRole}
              onChange={(e) => setNRole(e.target.value as 'psixoloq' | 'dietoloq' | 'all')}
              className="w-full rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-[14px] outline-none focus:border-[var(--accent)]"
            >
              <option value="psixoloq">Psixoloqlar</option>
              <option value="dietoloq">Dietoloqlar</option>
              <option value="all">Bütün yetkililər</option>
            </select>
          </div>
          <div>
            <label htmlFor="wt-prio" className="mb-1 block text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Prioritet</label>
            <select
              id="wt-prio"
              value={nPriority}
              onChange={(e) => setNPriority(e.target.value as 'low' | 'normal' | 'high')}
              className="w-full rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-[14px] outline-none focus:border-[var(--accent)]"
            >
              <option value="high">Yüksək</option>
              <option value="normal">Normal</option>
              <option value="low">Aşağı</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="wt-title" className="mb-1 block text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Vəzifə adı</label>
            <input
              id="wt-title"
              type="text"
              value={nTitle}
              maxLength={160}
              onChange={(e) => setNTitle(e.target.value)}
              placeholder="Məsələn: Həftəlik hesabatı hazırla"
              className="w-full rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[14.5px] outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="wt-desc" className="mb-1 block text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">İzah — yetkili nə etməlidir?</label>
            <textarea
              id="wt-desc"
              value={nDesc}
              maxLength={1000}
              rows={3}
              onChange={(e) => setNDesc(e.target.value)}
              placeholder="Ətraflı yazın: hansı bölmədə, nə vaxta qədər, hansı addımlar..."
              className="w-full resize-y rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={addTask}
          disabled={busy === 'new'}
          className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {busy === 'new' ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
          Vəzifəni əlavə et
        </button>
      </div>

      {/* Aktiv vəzifələr */}
      <div className="mt-4 space-y-2.5">
        {loading && <div className="pl-card p-4 text-center text-[13.5px] text-[var(--muted)]">Yüklənir...</div>}
        {!loading && active.length === 0 && (
          <div className="pl-card p-4 text-center text-[13.5px] text-[var(--muted)]">Aktiv vəzifə yoxdur — yuxarıdan əlavə edin.</div>
        )}
        {!loading && active.map((t) => {
          const doneBy = t.updates.filter((u) => u.done)
          return (
            <div key={t.id} className="pl-card flex flex-wrap items-start gap-3 p-4">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/12 text-[var(--accent-text)]" aria-hidden="true">
                <ClipboardList className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[14.5px] font-bold text-[var(--ink)]">{t.title}</p>
                  <span className="tag border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]">{W_ROLE_LABEL[t.role] ?? t.role}</span>
                  <span className="tag border-[var(--line-strong)] text-[var(--muted)]">{W_PRIORITY_LABEL[t.priority]}</span>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">{t.description}</p>
                {doneBy.length > 0 && (
                  <p className="mt-1.5 flex flex-wrap items-center gap-1 text-[12px] text-[var(--good)]">
                    <Check className="size-3.5 shrink-0" aria-hidden="true" />
                    {doneBy.slice(0, 5).map((u) => `${u.specialist?.name ?? 'Yetkili'} (${u.createdAt ? new Date(u.createdAt).toLocaleDateString('az') : ''})`).join(' · ')}
                    {doneBy.length > 5 && ` +${doneBy.length - 5}`}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeTask(t)}
                disabled={busy === t.id}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--alert)]/12 px-3.5 py-1.5 text-[13px] font-semibold text-[var(--alert)] transition-colors hover:bg-[var(--alert)]/20"
              >
                {busy === t.id ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <Trash2 className="size-3.5" aria-hidden="true" />} Sil
              </button>
            </div>
          )
        })}
      </div>

      {/* Silinmiş vəzifələr — bərpa mümkün */}
      {removed.length > 0 && (
        <div className="mt-5">
          <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Silinmiş vəzifələr</p>
          <div className="mt-2 space-y-2">
            {removed.map((t) => (
              <div key={t.id} className="pl-card flex flex-wrap items-center gap-3 p-3.5 opacity-70">
                <p className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-[var(--ink)]">{t.title}</p>
                <span className="tag border-[var(--line-strong)] text-[var(--muted)]">{W_ROLE_LABEL[t.role] ?? t.role}</span>
                <button
                  type="button"
                  onClick={() => activateTask(t)}
                  disabled={busy === t.id}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--good)]/12 px-3 py-1.5 text-[12.5px] font-semibold text-[var(--good)] transition-colors hover:bg-[var(--good)]/20"
                >
                  Bərpa et
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <TipNote>
        Burada əlavə etdiyiniz vəzifələr həmin roldaki yetkililərin &quot;Öz İşim&quot; bölməsində görünür.
        Yetkili işi bitirəndə &quot;Tamamlandı&quot; basır — siz burada adını və tarixini görürsünüz.
      </TipNote>
    </div>
  )
}

function AdminPanel({ me, token }: { me: KabinetUser; token: string }) {
  const kabinetLogout = usePreLife((s) => s.kabinetLogout)
  const setView = usePreLife((s) => s.setView)
  const [rows, setRows] = useState<ARow[]>([])
  const [totals, setTotals] = useState<{ specialists: number; sessions: number; pending: number; accepted: number; done: number; earnings: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [tab, setTab] = useState<'all' | 'psixoloq' | 'dietoloq'>('all')
  const { toast } = useToast()

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch('/api/admin/stats', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Alınmadı')
      setRows(j.rows ?? [])
      setTotals(j.totals ?? null)
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    } finally {
      setLoading(false)
    }
  }, [token, toast])

  useEffect(() => { reload() }, [reload])

  const filtered = rows.filter((r) => (tab === 'all' || r.role === tab) && (!q.trim() || r.name.toLocaleLowerCase('az').includes(q.trim().toLocaleLowerCase('az')) || r.email.includes(q.trim().toLowerCase())))

  const copyMeet = (row: ARow) => {
    if (!row.meetLink) return
    const link: string = row.meetLink
    navigator.clipboard?.writeText(link).then(
      () => toast({ title: 'Kopyalandı', description: link }),
      () => toast({ title: link, description: 'Linki seçib kopyalayın' })
    )
  }

  return (
    <div>
      {/* Başlıq kartı */}
      <div className="pl-card flex flex-wrap items-center gap-4 p-5">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[var(--deep)] text-[22px] text-[var(--deep-ink)]" aria-hidden="true">👑</div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[18px] font-bold text-[var(--ink)]">{me.name}</h2>
            <span className="tag border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]">Ümumi nəzarət</span>
          </div>
          <p className="mt-0.5 text-[13px] text-[var(--muted)]">{me.email} — bütün mütəxəssislərin meet hesabları və seans statistikası</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setView('oz-isim')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/12 px-3.5 py-2 text-[13px] font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent)]/20"
          >
            <BriefcaseBusiness className="size-3.5" aria-hidden="true" /> Öz İşim
          </button>
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--raised)] px-3.5 py-2 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
          >
            <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} aria-hidden="true" /> Yenilə
          </button>
          <button
            type="button"
            onClick={() => { fetch('/api/auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${token}` } }).catch(() => {}); kabinetLogout() }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--alert)]/12 px-3.5 py-2 text-[13px] font-semibold text-[var(--alert)] transition-colors hover:bg-[var(--alert)]/20"
          >
            <LogOut className="size-3.5" aria-hidden="true" /> Çıxış
          </button>
        </div>
      </div>

      {/* Ümumi kartlar */}
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Mütəxəssis" value={totals?.specialists ?? rows.length} hint="psixoloq + dietoloq" icon={<UserRound className="size-4" />} tone="neutral" />
        <StatCard label="Cəmi seans" value={totals?.sessions ?? 0} hint={`${totals?.pending ?? 0} gözləyir`} icon={<CalendarCheck className="size-4" />} tone="neutral" />
        <StatCard label="Təsdiqli" value={totals?.accepted ?? 0} hint={`${totals?.done ?? 0} bitdi`} icon={<BadgeCheck className="size-4" />} tone="good" />
        <StatCard label="Ümumi qazanc" value={`${totals?.earnings ?? 0} ₼`} hint="qəbul + bitmiş" icon={<Wallet className="size-4" />} tone="good" />
      </div>

      {/* Mütəxəssislər cədvəli — meet hesabları */}
      <div className="mt-5">
        <SectionHead eyebrow="Meet hesabları" title="Mütəxəssislərin görüş linkləri və statistikası" />
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ad və ya e-poçt axtar..."
              aria-label="Mütəxəssis axtar"
              className="w-[240px] rounded-full border border-[var(--line)] bg-[var(--bg)] py-2 pl-9 pr-4 text-[13.5px] outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" className="filter" data-active={tab === 'all'} onClick={() => setTab('all')}>Hamısı ({rows.length})</button>
            <button type="button" className="filter" data-active={tab === 'psixoloq'} onClick={() => setTab('psixoloq')}>Psixoloqlar</button>
            <button type="button" className="filter" data-active={tab === 'dietoloq'} onClick={() => setTab('dietoloq')}>Dietoloqlar</button>
          </div>
        </div>

        <div className="pl-card overflow-x-auto p-0">
          <table className="w-full min-w-[760px] text-[13.5px]">
            <thead>
              <tr className="border-b border-[var(--line)] text-left text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
                <th className="px-4 py-3">Mütəxəssis</th>
                <th className="px-4 py-3">Meet hesabı</th>
                <th className="px-4 py-3 text-center">Gözləyir</th>
                <th className="px-4 py-3 text-center text-[var(--good)]">Təsdiqli</th>
                <th className="px-4 py-3 text-center">Bitdi</th>
                <th className="px-4 py-3 text-right">Qazanc</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-[var(--muted)]">Yüklənir...</td></tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-[var(--muted)]">Heç nə tapılmadı.</td></tr>
              )}
              {!loading && filtered.map((row) => (
                <tr key={row.id} className="border-b border-[var(--line)]/60 last:border-0 hover:bg-[var(--tint)]/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <img src={row.photo} alt="" aria-hidden="true" className="size-8 shrink-0 rounded-full object-cover object-top" />
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold text-[var(--ink)]">{row.name}</p>
                        <p className="truncate text-[11.5px] text-[var(--muted)]">{row.title} · {row.price} ₼</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {row.meetLink ? (
                      <button
                        type="button"
                        onClick={() => copyMeet(row)}
                        title="Kopyala"
                        className="inline-flex max-w-[260px] items-center gap-1.5 truncate rounded-full bg-[var(--tint)] px-3 py-1 text-[12px] font-medium text-[var(--accent-text)] transition-colors hover:bg-[var(--accent)]/15"
                      >
                        <Video className="size-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{row.meetLink.replace(/^https?:\/\//, '')}</span>
                      </button>
                    ) : (
                      <span className="text-[12px] italic text-[var(--muted)]">qeyd olunmayıb</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center font-semibold text-[var(--accent-text)]">{row.stats.pending}</td>
                  <td className="px-4 py-3 text-center font-semibold text-[var(--good)]">{row.stats.accepted}</td>
                  <td className="px-4 py-3 text-center text-[var(--muted)]">{row.stats.done}</td>
                  <td className="px-4 py-3 text-right font-semibold text-[var(--ink)]">{row.stats.earnings} ₼</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vəzifə idarəsi — "Öz İşim" bölməsinə məzmun əlavə et */}
      <TaskManagerPanel token={token} />

      <TipNote>
        Baş admin bütün mütəxəssislərin meet hesablarını, seans saylarını və qazancını görür.
        Hər mütəxəssis öz meet linkini öz kabinetindən yeniləyə bilər — dəyişiklik burada dərhal görünür.
      </TipNote>
    </div>
  )
}

// ---------- Əsas panel ----------

function KabinetPanel({ me, token }: { me: KabinetUser; token: string }) {
  const kabinetLogout = usePreLife((s) => s.kabinetLogout)
  const setView = usePreLife((s) => s.setView)
  const [tab, setTab] = useState<'requests' | 'upcoming' | 'history'>('requests')
  const [meetLink, setMeetLink] = useState(me.meetLink ?? '')
  const [meetEditing, setMeetEditing] = useState(false)
  const [meetSaving, setMeetSaving] = useState(false)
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

  const saveMeet = async () => {
    setMeetSaving(true)
    try {
      const r = await fetch('/api/meet', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ meetLink }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Yadda saxlanmadı')
      setMeetEditing(false)
      toast({ title: 'Meet hesabı yeniləndi', description: meetLink })
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    } finally {
      setMeetSaving(false)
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
            onClick={() => setView('oz-isim')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/12 px-3.5 py-2 text-[13px] font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent)]/20"
          >
            <BriefcaseBusiness className="size-3.5" aria-hidden="true" /> Öz İşim
          </button>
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

      {/* Meet hesabınız — müştərilərə göndərilən görüş linki */}
      <div className="pl-card mt-4 flex flex-wrap items-center gap-3 p-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--muted)]" aria-hidden="true">
          <Video className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Meet hesabınız</p>
          {meetEditing ? (
            <input
              type="url"
              value={meetLink}
              onChange={(e) => setMeetLink(e.target.value)}
              placeholder="https://meet.google.com/..."
              aria-label="Meet linki"
              className="mt-1 w-full rounded-[10px] border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-[13px] outline-none focus:border-[var(--accent)]"
            />
          ) : (
            <p className="mt-0.5 truncate text-[13.5px] font-semibold text-[var(--ink)]">
              {meetLink || 'Meet linki qeyd olunmayıb'}
            </p>
          )}
        </div>
        {meetEditing ? (
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={saveMeet}
              disabled={meetSaving}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-3.5 py-1.5 text-[13px] font-bold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
            >
              <Check className="size-3.5" aria-hidden="true" /> Yadda saxla
            </button>
            <button
              type="button"
              onClick={() => { setMeetEditing(false); setMeetLink(me.meetLink ?? '') }}
              className="rounded-full bg-[var(--raised)] px-3 py-1.5 text-[13px] font-semibold text-[var(--muted)]"
            >
              Ləğv
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setMeetEditing(true)}
            className="shrink-0 rounded-full bg-[var(--raised)] px-3.5 py-1.5 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
          >
            Dəyiş
          </button>
        )}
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
        kabinetUser.isAdmin ? (
          <AdminPanel me={kabinetUser} token={kabinetToken} />
        ) : (
          <KabinetPanel me={kabinetUser} token={kabinetToken} />
        )
      ) : (
        <LoginCard />
      )}
    </div>
  )
}
