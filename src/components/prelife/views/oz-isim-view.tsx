'use client'

// "Öz İşim" — yetkililərin şəxsi iş paneli (User-əsaslı sistem).
// Yalnız giriş etmiş yetkililər və baş admin görür:
//   PSİXOLOQ tabları:  Seanslar · Təqvim · Müştərilər · Gəlir · Profil ·
//                      Doğrulama · Bildirişlər · Vəzifələrim
//   DİETOLOQ tabları:  Seanslar · Təqvim · Müştərilər · Gəlir · Yemək planları ·
//                      Anketlər · Profil · Doğrulama · Bildirişlər · Vəzifələrim
//                      (psixoloq panelindəki hər şey eyni; yaş qrupu/terapi üsulları
//                      yerinə uzmanlıq + danışan anketi + gün/öyün yemək planı)
//   DIGƏR YETKİLİLƏR (idman / kitablar):
//                      Bildirişlər · Vəzifələrim
//   ADMİN tabları:     İstifadəçilər (axtarış, rol ver/al) · Doğrulamalar (psixoloq +
//                      dietoloq) · Vəzifə idarəsi · Statistika (YALNIZ toplam seans sayı)
// Hər yetkili YALNIZ öz məlumatlarını görür — server tərəfdə təmin olunur.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Apple, BadgeCheck, Ban, Bell, CalendarCheck, CalendarClock, CalendarX2, Check, ChevronDown, ChevronLeft, ChevronRight,
  ClipboardList, Coffee, Eraser, FileText, History, LayoutDashboard, Loader2, LockKeyhole, LogOut, Mail, MoonStar, PenLine, Plus, RefreshCw,
  Search, Sparkles, Trash2, TrendingUp, Upload, UserRound, Users, Wallet,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ViewHeader, TipNote } from '@/components/prelife/view-shell'
import { InitialsAvatar } from '@/components/prelife/initials-avatar'
import { dateKey, usePreLife, type AuthUser } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import { isStaffRole, roleLabel, STAFF_ROLES } from '@/lib/roles'
import { DietProfileTab, DietSurveysTab, DietPlansTab } from './oz-diet-extras'
import { SalonInfoTab, EquipmentTab, TrainersTab } from './oz-gym-extras'
import { MyProductsTab, SellerOrdersTab, SalesStatsTab } from './oz-shop-extras'
import { LibraryTab } from './oz-library-extras'
import { FounderClubsTab, hasFoundedClubs } from './oz-clubs-extras'
import { MyPlacesTab } from './oz-places-extras'
import { AdminGymsTab, AdminClubsTab, AdminPlacesTab } from './oz-admin-extras'

// ---------- API növləri ----------

interface PsyDocInfo { id: string; name: string; mime: string; size: number; createdAt: string }

interface PsyProfileData {
  id: string
  photo: string
  title: string
  about: string
  education: string
  certificates: string
  tags: string
  methods: string
  ageGroups: string
  therapyFormat: string // individual | couple | both
  sessionFormat: string // online | inperson | both
  address: string
  languages: string
  price: number
  firstPrice: number
  durationMin: number
  instagram: string | null
  whatsapp: string | null
  linkedin: string | null
  youtube: string | null
  web: string | null
  verified: boolean
  docs: PsyDocInfo[]
}

interface PsySession {
  id: string
  date: string
  time: string
  topic: string
  note: string | null
  price: number
  format: string
  status: string
  cancelReason: string | null
  client: { id: string; name: string; email: string; phone: string | null }
}

// Ləğv zamanı təklif olunan hazır səbəblər (+ "Digər" — sərbəst mətn)
const CANCEL_REASONS = [
  'Müştəri gəlmədi',
  'Müştərinin xahişi ilə',
  'Vacib iş yarandı',
  'Xəstəliyə görə',
  'Zaman ziddiyyəti oldu',
  'Texniki problem',
]

/** Ləğv onay pəncərəsi — hazır səbəblər + "Digər" (öz səbəbini yaz) */
function SessionCancelDialog({ s, busy, onClose, onConfirm }: {
  s: PsySession; busy: boolean; onClose: () => void; onConfirm: (reason: string) => void
}) {
  const [reason, setReason] = useState('')
  const [other, setOther] = useState(false)
  const [otherText, setOtherText] = useState('')
  const finalReason = (other ? otherText.trim() : reason)

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Seansın ləğvi">
      <div className="absolute inset-0 bg-black/55 backdrop-blur-[6px]" onClick={onClose} aria-hidden="true" />
      <div className="pl-modal-pop relative z-10 w-full max-w-[440px] rounded-[20px] border border-[var(--line)] bg-[var(--bg)] p-6 shadow-2xl">
        <p className="flex items-center gap-2.5 text-[16px] font-bold text-[var(--ink)]">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--alert)]/12 text-[var(--alert)]" aria-hidden="true">
            <Ban className="size-4" />
          </span>
          Seansı ləğv et
        </p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--muted)]">
          <b className="text-[var(--ink)]">{s.client.name}</b> · {wdOf(s.date)}, {prettyDate(s.date)} · {s.time}.
          Müştəriyə ləğv bildirişi və səbəb göndəriləcək.
        </p>

        <p className="mt-4 text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">Səbəb seç</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {CANCEL_REASONS.map((r) => (
            <button key={r} type="button" onClick={() => { setReason(r); setOther(false) }} aria-pressed={!other && reason === r}
              className={cn('rounded-full border px-3 py-1.5 text-[12px] font-bold transition-colors',
                !other && reason === r
                  ? 'border-transparent bg-[var(--alert)]/15 text-[var(--alert)]'
                  : 'border-[var(--line)] text-[var(--muted)] hover:border-[var(--alert)]/45 hover:text-[var(--alert)]')}>
              {r}
            </button>
          ))}
          <button type="button" onClick={() => { setOther(true); setReason('') }} aria-pressed={other}
            className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-bold transition-colors',
              other
                ? 'border-transparent bg-[var(--alert)]/15 text-[var(--alert)]'
                : 'border-[var(--line)] text-[var(--muted)] hover:border-[var(--alert)]/45 hover:text-[var(--alert)]')}>
            <PenLine className="size-3.5" aria-hidden="true" /> Digər
          </button>
        </div>
        {other && (
          <input autoFocus value={otherText} onChange={(e) => setOtherText(e.target.value)} maxLength={300}
            placeholder="Səbəbi özün yaz..."
            className="mt-2.5 w-full rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none focus:border-[var(--accent)]" />
        )}

        <div className="mt-5 flex gap-2">
          <button type="button" onClick={onClose}
            className="flex-1 rounded-full bg-[var(--raised)] py-2.5 text-[13.5px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]">
            İmtina
          </button>
          <button type="button" disabled={busy || !finalReason} onClick={() => onConfirm(finalReason)}
            className="flex-1 rounded-full bg-[var(--alert)] py-2.5 text-[13.5px] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50">
            {busy ? 'Göndərilir...' : 'Ləğv et'}
          </button>
        </div>
      </div>
    </div>
  )
}

/** "Təxirə sal" pəncərəsi — yeni tarix + saat seçilir, müştəriyə bildiriş gedir.
 *  Məşğul (başqa aktiv seans olan) və keçmiş saatlar seçilə bilməz. */
function SessionPostponeDialog({ s, busy, taken, onClose, onConfirm }: {
  s: PsySession; busy: boolean; taken: Set<string>
  onClose: () => void; onConfirm: (newDate: string, newTime: string) => void
}) {
  const [nd, setNd] = useState(s.date >= dateKey() ? s.date : dateKey())
  const [nt, setNt] = useState('')
  const days = useMemo(() => nextDays(14), [])
  // İş saatları — təqvimlə eyni: 09:00–23:00 + gecə 00:00–02:00
  const hours = useMemo(() => [
    ...Array.from({ length: 15 }, (_, i) => `${String(9 + i).padStart(2, '0')}:00`),
    '00:00', '01:00', '02:00',
  ], [])
  const minOf = (t: string) => {
    const h = Number(t.slice(0, 2)); const m = Number(t.slice(3, 5))
    return (h < 6 ? h + 24 : h) * 60 + m
  }
  const now = new Date()
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const isToday = nd === dateKey()
  const cur = `${s.date}|${s.time}`

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Seansı təxirə sal">
      <div className="absolute inset-0 bg-black/55 backdrop-blur-[6px]" onClick={onClose} aria-hidden="true" />
      <div className="pl-modal-pop relative z-10 max-h-[86vh] w-full max-w-[520px] overflow-y-auto rounded-[20px] border border-[var(--line)] bg-[var(--bg)] p-6 shadow-2xl">
        <p className="flex items-center gap-2.5 text-[16px] font-bold text-[var(--ink)]">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent-text)]" aria-hidden="true">
            <History className="size-4" />
          </span>
          Seansı təxirə sal
        </p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--muted)]">
          <b className="text-[var(--ink)]">{s.client.name}</b> · {wdOf(s.date)}, {prettyDate(s.date)} · {s.time}.
          Aşağıdan <b className="text-[var(--ink)]">yeni vaxt</b> seç — müştəriyə bildiriş gedəcək.
        </p>

        {/* Yeni tarix — 14 gün, 7 sütunlu tor (2 sətir) */}
        <p className="mt-4 text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">Yeni tarix</p>
        <div className="mt-2 grid grid-cols-7 gap-1">
          {days.map((d) => {
            const on = nd === d
            const isTodayChip = d === dateKey()
            return (
              <button key={d} type="button" onClick={() => { setNd(d); setNt('') }} aria-pressed={on}
                className={cn('flex min-w-[54px] flex-col items-center rounded-[12px] border px-2 py-2 transition-colors',
                  on ? 'border-transparent bg-[var(--deep)] text-[var(--deep-ink)]'
                    : isTodayChip ? 'border-[var(--accent)]/60 bg-[var(--accent)]/10 text-[var(--ink)] hover:bg-[var(--accent)]/15'
                      : 'border-[var(--line)] text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]')}>
                <span className={cn('text-[8.5px] font-extrabold uppercase tracking-[0.12em]', on ? 'opacity-75' : 'text-[var(--muted)]')}>{wdOf(d)}</span>
                <span className="mt-0.5 text-[16px] font-extrabold leading-none tracking-tight">{Number(d.split('-')[2])}</span>
                <span className={cn('text-[9px] font-bold', on ? 'opacity-75' : 'text-[var(--muted)]')}>{MONTHS[Number(d.split('-')[1]) - 1]}</span>
              </button>
            )
          })}
        </div>

        {/* Yeni saat — üfüqi tor; məşğul / keçmiş saatlar qapalı */}
        <p className="mt-4 text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">Yeni saat</p>
        <div className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
          {hours.map((h) => {
            const busySlot = taken.has(`${nd}|${h}`)
            const isCur = `${nd}|${h}` === cur
            const passed = isToday && minOf(h) <= nowMin
            const dis = busySlot || isCur || passed
            const on = nt === h
            return (
              <button key={h} type="button" disabled={dis} onClick={() => setNt(h)} aria-pressed={on}
                title={busySlot ? 'Bu saatda artıq seans var' : isCur ? 'İndiki vaxtı' : passed ? 'Bu saat keçib' : undefined}
                className={cn('rounded-[11px] border py-2 text-[12.5px] font-extrabold tabular-nums transition-colors',
                  on ? 'border-transparent bg-[var(--deep)] text-[var(--deep-ink)]'
                    : dis ? 'cursor-not-allowed border-[var(--line)] bg-[var(--tint)] text-[var(--muted)]/40'
                      : 'border-[var(--line)] text-[var(--ink)] hover:border-[var(--line-strong)] hover:bg-[var(--tint)]')}>
                {h}
              </button>
            )
          })}
        </div>

        {nt && (
          <p className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-3 py-1 text-[12.5px] font-bold text-[var(--accent)]">
            <CalendarClock className="size-3.5" aria-hidden="true" />
            Yeni vaxt: {wdOf(nd)}, {prettyDate(nd)} · {nt}
          </p>
        )}

        <div className="mt-5 flex gap-2">
          <button type="button" onClick={onClose}
            className="flex-1 rounded-full bg-[var(--raised)] py-2.5 text-[13.5px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]">
            İmtina
          </button>
          <button type="button" disabled={busy || !nt || `${nd}|${nt}` === cur} onClick={() => onConfirm(nd, nt)}
            className="flex-1 rounded-full bg-[var(--deep)] py-2.5 text-[13.5px] font-bold text-[var(--deep-ink)] transition-opacity hover:opacity-90 disabled:opacity-50">
            {busy ? 'Göndərilir...' : 'Təxirə sal'}
          </button>
        </div>
      </div>
    </div>
  )
}

interface PsyStats {
  status: { pending: number; accepted: number; cancelled: number; done: number }
  total: number
  income: {
    day: number; week: number; month: number; total: number
    history?: { key: string; label: string; total: number }[]
  }
  clients: {
    total: number; newCount: number; oldCount: number
    rows: { id: string; name: string; email: string; phone: string | null; sessions: number; isNew: boolean }[]
  }
}

interface CalSlot { id: string; date: string; time: string; busy: boolean; note: string | null }

interface Notif { id: string; title: string; body: string; read: boolean; createdAt: string; sessionId: string | null }

interface AdminUserRow {
  id: string; name: string; email: string; phone: string | null; role: string
  emailVerified: boolean; createdAt: string
  psy: { verified: boolean; title: string } | null
  diet: { verified: boolean; title: string } | null
  totalSessions: number
}

interface WUpdate { id: string; note?: string | null; done: boolean; createdAt: string; user?: { name: string; role: string } | null }
interface WTask { id: string; role: string; title: string; description: string; priority: string; active: boolean; updates: WUpdate[]; myUpdates?: WUpdate[] }

// ---------- Köməkçilər ----------

const WD = ['B.e.', 'Ç.a.', 'Çər', 'C.a.', 'Cüm', 'Şən', 'Baz']
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avq', 'sen', 'okt', 'noy', 'dek']

function prettyDate(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  return `${d} ${MONTHS[new Date(y, m - 1).getMonth()]}`
}

function wdOf(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  return WD[(new Date(y, m - 1, d).getDay() + 6) % 7]
}

function nextDays(n: number): string[] {
  const out: string[] = []
  const now = new Date()
  for (let i = 0; i < n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
    out.push(dateKey(d.getTime()))
  }
  return out
}

// ISO tarixdən n gün əvvəl/sonra (təqvim həftəsinin hesablanması üçün)
function addDays(key: string, n: number): string {
  const [y, m, d] = key.split('-').map(Number)
  return dateKey(new Date(y, m - 1, d + n).getTime())
}

// Həftənin bazar ertəsi (ISO tarix)
function mondayOf(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  const wd = (dt.getDay() + 6) % 7 // 0 = bazar ertəsi
  return dateKey(new Date(y, m - 1, d - wd).getTime())
}

function prettyWhen(iso: string): string {
  const dt = new Date(iso)
  const hm = `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`
  return dateKey(dt.getTime()) === dateKey() ? `bugün ${hm}` : `${dt.getDate()} ${MONTHS[dt.getMonth()]}, ${hm}`
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'Gözləyir', accepted: 'Qəbul edilib', cancelled: 'Ləğv edilib', done: 'Bitib',
}
const STATUS_TONE: Record<string, string> = {
  pending: 'border-[var(--line-strong)] text-[var(--muted)]',
  accepted: 'border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]',
  cancelled: 'border-[var(--alert)]/40 bg-[var(--alert)]/10 text-[var(--alert)]',
  done: 'border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]',
}

// Panelin tab sətirində GÖSTƏRİLMƏYƏN tablar — yalnız sidebar menyu ilə açılır.
// İstək üzrə: "Seanslar" və "Gəlir" panel sətirində təkrar olmasın (sidebar-da
// artıq 1 yerdə var). Mövzu özü qalır — sidebar-dakı "Seanslar"/"Gəlir" itemləri
// həmin tabların məzmununu açır.
const HIDDEN_PILL_TABS = new Set(['sessions', 'income'])

// ---------- Tab konstantları ----------

type PsyTab = 'overview' | 'sessions' | 'calendar' | 'clients' | 'income' | 'profile' | 'verify' | 'notifications' | 'tasks'
type DietTab = 'overview' | 'sessions' | 'calendar' | 'clients' | 'income' | 'plans' | 'surveys' | 'profile' | 'verify' | 'notifications' | 'tasks'
type AdminTab = 'users' | 'approvals' | 'gyms' | 'places' | 'clubs' | 'tasks' | 'overview'
type StaffTab = 'notifications' | 'tasks'
type SalonTab = 'salon' | 'equipment' | 'trainers' | 'products' | 'orders' | 'stats' | 'notifications' | 'tasks'
type SaticiTab = 'products' | 'orders' | 'stats' | 'notifications' | 'tasks'
type MekanTab = 'places' | 'notifications' | 'tasks'
type LibTab = 'library' | 'clubs' | 'notifications' | 'tasks'

const PSY_TABS: { id: PsyTab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'İcmal', icon: <LayoutDashboard className="size-3.5" /> },
  { id: 'sessions', label: 'Seanslar', icon: <CalendarCheck className="size-3.5" /> },
  { id: 'calendar', label: 'Təqvim', icon: <CalendarClock className="size-3.5" /> },
  { id: 'clients', label: 'Müştərilər', icon: <Users className="size-3.5" /> },
  { id: 'income', label: 'Gəlir', icon: <Wallet className="size-3.5" /> },
  { id: 'profile', label: 'Profil', icon: <UserRound className="size-3.5" /> },
  { id: 'verify', label: 'Doğrulama', icon: <BadgeCheck className="size-3.5" /> },
  { id: 'notifications', label: 'Bildirişlər', icon: <Bell className="size-3.5" /> },
  { id: 'tasks', label: 'Vəzifələrim', icon: <ClipboardList className="size-3.5" /> },
]

// Dietoloq — psixoloq panelindəki HƏR ŞEY + anketlər və yemək planları
// (uzmanlıq: kilo verme / kilo alma / sporcu / çocuk beslenmesi).
const DIET_TABS: { id: DietTab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'İcmal', icon: <LayoutDashboard className="size-3.5" /> },
  { id: 'sessions', label: 'Seanslar', icon: <CalendarCheck className="size-3.5" /> },
  { id: 'calendar', label: 'Təqvim', icon: <CalendarClock className="size-3.5" /> },
  { id: 'clients', label: 'Müştərilər', icon: <Users className="size-3.5" /> },
  { id: 'income', label: 'Gəlir', icon: <Wallet className="size-3.5" /> },
  { id: 'plans', label: 'Yemək planları', icon: <Apple className="size-3.5" /> },
  { id: 'surveys', label: 'Anketlər', icon: <ClipboardList className="size-3.5" /> },
  { id: 'profile', label: 'Profil', icon: <UserRound className="size-3.5" /> },
  { id: 'verify', label: 'Doğrulama', icon: <BadgeCheck className="size-3.5" /> },
  { id: 'notifications', label: 'Bildirişlər', icon: <Bell className="size-3.5" /> },
  { id: 'tasks', label: 'Vəzifələrim', icon: <ClipboardList className="size-3.5" /> },
]

// İdman mütəxəssisi / kitablar kuratoru — ümumi yetkili tabları.
// Bu rolların öz bölmələri sonradakı spec-lərlə əlavə olunacaq.
const STAFF_TABS: { id: StaffTab; label: string; icon: React.ReactNode }[] = [
  { id: 'notifications', label: 'Bildirişlər', icon: <Bell className="size-3.5" /> },
  { id: 'tasks', label: 'Vəzifələrim', icon: <ClipboardList className="size-3.5" /> },
]

const ADMIN_TABS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
  { id: 'users', label: 'İstifadəçilər', icon: <Users className="size-3.5" /> },
  { id: 'approvals', label: 'Doğrulamalar', icon: <BadgeCheck className="size-3.5" /> },
  { id: 'gyms', label: 'Salonlar', icon: <TrendingUp className="size-3.5" /> },
  { id: 'places', label: 'Məkanlar', icon: <TrendingUp className="size-3.5" /> },
  { id: 'clubs', label: 'Kulublar', icon: <TrendingUp className="size-3.5" /> },
  { id: 'tasks', label: 'Vəzifə idarəsi', icon: <ClipboardList className="size-3.5" /> },
  { id: 'overview', label: 'Statistika', icon: <TrendingUp className="size-3.5" /> },
]

// SALON SAHİBİ — salon + ekipman + antrenor + market (bölmə 4 + 5)
const SALON_TABS: { id: SalonTab; label: string; icon: React.ReactNode }[] = [
  { id: 'salon', label: 'Salonum', icon: <Apple className="size-3.5" /> },
  { id: 'equipment', label: 'Ekipmanlar', icon: <Apple className="size-3.5" /> },
  { id: 'trainers', label: 'Antrenorlar', icon: <Apple className="size-3.5" /> },
  { id: 'products', label: 'Məhsullarım', icon: <Apple className="size-3.5" /> },
  { id: 'orders', label: 'Sifarişlər', icon: <Apple className="size-3.5" /> },
  { id: 'stats', label: 'Satış hesabatı', icon: <Apple className="size-3.5" /> },
  { id: 'notifications', label: 'Bildirişlər', icon: <Bell className="size-3.5" /> },
  { id: 'tasks', label: 'Vəzifələrim', icon: <ClipboardList className="size-3.5" /> },
]

// SATICI — market (bölmə 5)
const SATICI_TABS: { id: SaticiTab; label: string; icon: React.ReactNode }[] = [
  { id: 'products', label: 'Məhsullarım', icon: <Apple className="size-3.5" /> },
  { id: 'orders', label: 'Sifarişlər', icon: <Apple className="size-3.5" /> },
  { id: 'stats', label: 'Satış hesabatı', icon: <Apple className="size-3.5" /> },
  { id: 'notifications', label: 'Bildirişlər', icon: <Bell className="size-3.5" /> },
  { id: 'tasks', label: 'Vəzifələrim', icon: <ClipboardList className="size-3.5" /> },
]

// OXU MƏKÂNI SAHİBİ (bölmə 8)
const MEKAN_TABS: { id: MekanTab; label: string; icon: React.ReactNode }[] = [
  { id: 'places', label: 'Məkanlarım', icon: <Apple className="size-3.5" /> },
  { id: 'notifications', label: 'Bildirişlər', icon: <Bell className="size-3.5" /> },
  { id: 'tasks', label: 'Vəzifələrim', icon: <ClipboardList className="size-3.5" /> },
]

// YARIM ADMİN — kitabxana + kulub onayları (bölmə 6 + 7)
const LIB_TABS: { id: LibTab; label: string; icon: React.ReactNode }[] = [
  { id: 'library', label: 'Kitabxana', icon: <Apple className="size-3.5" /> },
  { id: 'clubs', label: 'Kulub onayları', icon: <Apple className="size-3.5" /> },
  { id: 'notifications', label: 'Bildirişlər', icon: <Bell className="size-3.5" /> },
  { id: 'tasks', label: 'Vəzifələrim', icon: <ClipboardList className="size-3.5" /> },
]

/** Rolun panel tab siyahısı (admin → admin, psixoloq/dietoloq → tam, digərləri → ümumi). */
function tabsForRole(role?: string | null) {
  if (role === 'admin') return ADMIN_TABS
  if (role === 'psychologist') return PSY_TABS
  if (role === 'dietoloq') return DIET_TABS
  if (role === 'salon') return SALON_TABS
  if (role === 'satici') return SATICI_TABS
  if (role === 'mekan') return MEKAN_TABS
  if (role === 'librarian') return LIB_TABS
  return STAFF_TABS
}

// ---------- Girişsiz / icazəsiz hal ----------

function LockedCard({ me }: { me: AuthUser | null }) {
  return (
    <div className="mx-auto max-w-[440px]">
      <div className="pl-card overflow-hidden">
        <div className="border-b border-[var(--line)] bg-[var(--tint)] px-6 py-8 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[var(--deep)] text-[var(--deep-ink)]">
            <LockKeyhole className="size-5" aria-hidden="true" />
          </div>
          <h2 className="mt-3 text-[18px] font-bold text-[var(--ink)]">
            {me ? 'Bu bölmə yalnız yetkililər üçündür' : 'Bu bölmə giriş tələb edir'}
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">
            {me
              ? 'Sizin hesabınız adi istifadəçidir. Yetkili rolunu (psixoloq, dietoloq, idman mütəxəssisi, kitablar kuratoru) yalnız baş admin verir.'
              : 'Giriş edəndən sonra yetkili paneli burada açılır.'}
          </p>
        </div>
      </div>
      <TipNote>
        Yetkili rolü almaq üçün baş adminə müraciət edin. Rol verildikdə bu panel avtomatik açılır
        və adminin təyin etdiyi vəzifələr burada görünür.
      </TipNote>
    </div>
  )
}

// ---------- İcmal (dashboard) — panelin giriş lövhəsi ----------

/** Saata görə salamlama */
function greetOf(): string {
  const h = new Date().getHours()
  if (h >= 5 && h < 12) return 'Sabah xeyir'
  if (h >= 12 && h < 18) return 'Gün xeyir'
  if (h >= 18 && h < 22) return 'Axşam xeyir'
  return 'Salam'
}

/** Kart bölməsinin mini başlığı — təqvimdəki «tirjobs» üslubunda */
function OzSectionTitle({ title, right }: { title: string; right?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">
        <span className="h-3.5 w-1 rounded-full bg-[var(--accent)]" aria-hidden="true" />
        {title}
      </h2>
      {right}
    </div>
  )
}

const PRIORITY_AZ: Record<string, string> = { high: 'Yüksək', normal: 'Normal', low: 'Aşağı' }
const PRIORITY_DOT: Record<string, string> = {
  high: 'bg-[var(--alert)]', normal: 'bg-[var(--accent)]', low: 'bg-[var(--line-strong)]',
}

function OzOverviewTab({
  token, base, isDiet, onGo,
}: {
  token: string
  base: string
  isDiet: boolean
  onGo: (tab: 'sessions' | 'calendar' | 'clients' | 'income' | 'plans' | 'surveys' | 'profile' | 'notifications' | 'tasks') => void
}) {
  const [stats, setStats] = useState<PsyStats | null>(null)
  const [sessions, setSessions] = useState<PsySession[]>([])
  const [slots, setSlots] = useState<CalSlot[]>([])
  const [notifs, setNotifs] = useState<Notif[]>([])
  const [tasks, setTasks] = useState<WTask[]>([])
  const [loading, setLoading] = useState(true)

  const weekStart = useMemo(() => mondayOf(dateKey()), [])
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart])
  const todayKey = dateKey()

  // Bir dəfəyə 5 yüngül sorğu — hamısı paralel gedir
  useEffect(() => {
    let alive = true
    setLoading(true)
    const H = { Authorization: `Bearer ${token}` }
    Promise.all([
      fetch(`${base}/stats`, { headers: H, cache: 'no-store' }),
      fetch(`${base}/sessions`, { headers: H, cache: 'no-store' }),
      fetch(`${base}/calendar?from=${days[0]}&to=${days[6]}`, { headers: H, cache: 'no-store' }),
      fetch('/api/notifications', { headers: H, cache: 'no-store' }),
      fetch('/api/work', { headers: H, cache: 'no-store' }),
    ]).then(async ([rs, rss, rcal, rnot, rwork]) => {
      const jstats = await rs.json().catch(() => null)
      const js = await rss.json().catch(() => null)
      const jcal = await rcal.json().catch(() => null)
      const jnot = await rnot.json().catch(() => null)
      const jwork = await rwork.json().catch(() => null)
      if (!alive) return
      if (rs.ok) setStats(jstats)
      if (rss.ok) setSessions(js?.sessions ?? [])
      if (rcal.ok) setSlots(jcal?.slots ?? [])
      if (rnot.ok) setNotifs(jnot?.notifications ?? [])
      if (rwork.ok) setTasks(jwork?.tasks ?? [])
    }).catch(() => {}).finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [token, base, days])

  // Günün təqvim işarələri: boş / istirahət / dolu
  const marksOf = (d: string) => {
    const ds = slots.filter((x) => x.date === d)
    return {
      free: ds.filter((x) => !x.busy).length,
      rest: ds.filter((x) => x.busy && x.note === 'istirahet').length,
      busy: ds.filter((x) => x.busy && x.note !== 'istirahet').length,
    }
  }
  const todayMarks = marksOf(todayKey)
  const todaySessions = sessions
    .filter((s) => s.date === todayKey && s.status !== 'cancelled')
    .sort((a, b) => a.time.localeCompare(b.time))
  const pending = stats?.status.pending ?? sessions.filter((s) => s.status === 'pending').length
  const unread = notifs.filter((n) => !n.read).length
  const openTasks = tasks.filter((t) => t.active && !t.myUpdates?.some((u) => u.done))

  const kpis: { label: string; value: string; sub: string; icon: React.ReactNode; tile: string; glow: string; go: 'sessions' | 'income' | 'clients' }[] = [
    {
      label: 'Gözləyən sorğu', value: String(pending),
      sub: pending > 0 ? 'dərhal cavablandırın' : 'yeni sorğu yoxdur',
      icon: <Bell className="size-5" aria-hidden="true" />,
      tile: 'bg-[var(--alert)]/12 text-[var(--alert)]', glow: 'var(--alert)', go: 'sessions',
    },
    {
      label: 'Bugünkü seans', value: String(todaySessions.length),
      sub: todayChipOf(),
      icon: <CalendarCheck className="size-5" aria-hidden="true" />,
      tile: 'bg-[var(--accent)]/15 text-[var(--accent-text)]', glow: 'var(--accent)', go: 'sessions',
    },
    {
      label: 'Həftəlik gəlir', value: `${(stats?.income.week ?? 0).toLocaleString('az-AZ')} ₼`,
      sub: 'son 7 gün · tamamlanmış',
      icon: <Wallet className="size-5" aria-hidden="true" />,
      tile: 'bg-[var(--deep)]/15 text-[var(--deep)]', glow: 'var(--deep)', go: 'income',
    },
    {
      label: 'Müştərilər', value: String(stats?.clients.total ?? 0),
      sub: `${stats?.clients.newCount ?? 0} yeni bu ayda`,
      icon: <Users className="size-5" aria-hidden="true" />,
      tile: 'bg-[var(--good)]/12 text-[var(--good)]', glow: 'var(--good)', go: 'clients',
    },
  ]

  const actions: { label: string; icon: React.ReactNode; tab: 'calendar' | 'sessions' | 'income' | 'profile' | 'clients' | 'plans' | 'surveys' }[] = [
    { label: 'Təqvimi idarə et', icon: <CalendarClock className="size-4" aria-hidden="true" />, tab: 'calendar' },
    { label: 'Seans sorğuları', icon: <CalendarCheck className="size-4" aria-hidden="true" />, tab: 'sessions' },
    { label: 'Gəlir sxemi', icon: <TrendingUp className="size-4" aria-hidden="true" />, tab: 'income' },
    { label: 'Profilim', icon: <UserRound className="size-4" aria-hidden="true" />, tab: 'profile' },
    ...(isDiet
      ? [
          { label: 'Yemək planları', icon: <Apple className="size-4" aria-hidden="true" />, tab: 'plans' as const },
          { label: 'Danışan anketləri', icon: <ClipboardList className="size-4" aria-hidden="true" />, tab: 'surveys' as const },
        ]
      : [{ label: 'Müştərilərim', icon: <Users className="size-4" aria-hidden="true" />, tab: 'clients' as const }]),
  ]

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[132px] animate-pulse rounded-[18px] border border-[var(--line)] bg-[var(--tint)]" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-5">
          <div className="h-[260px] animate-pulse rounded-[18px] border border-[var(--line)] bg-[var(--tint)] lg:col-span-3" />
          <div className="h-[260px] animate-pulse rounded-[18px] border border-[var(--line)] bg-[var(--tint)] lg:col-span-2" />
        </div>
        <div className="h-[150px] animate-pulse rounded-[18px] border border-[var(--line)] bg-[var(--tint)]" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* KPI kartları — bütün göstəricilər bir baxışda */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => (
          <button
            key={k.label}
            type="button"
            onClick={() => onGo(k.go)}
            className="group relative overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--raised)] p-4 text-left shadow-[var(--shadow-1)] transition-all hover:-translate-y-0.5 hover:border-[var(--line-strong)] hover:shadow-[var(--shadow-2)]"
          >
            <span
              aria-hidden="true"
              className="absolute -right-5 -top-7 size-24 rounded-full opacity-20 blur-2xl transition-opacity group-hover:opacity-30"
              style={{ background: k.glow }}
            />
            <span className={cn('flex size-10 items-center justify-center rounded-[13px]', k.tile)}>{k.icon}</span>
            <p className="mt-3 text-[24px] font-extrabold leading-none tracking-tight text-[var(--ink)]">{k.value}</p>
            <p className="mt-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-[var(--muted)]">{k.label}</p>
            <p className="mt-1 truncate text-[11.5px] text-[var(--muted)]/75">{k.sub}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Bugünün proqramı */}
        <section className="pl-card p-5 lg:col-span-3">
          <OzSectionTitle
            title="Bugünün proqramı"
            right={<span className="tag">{wdOf(todayKey)}, {prettyDate(todayKey)}</span>}
          />
          {todaySessions.length === 0 ? (
            <div className="flex flex-col items-center gap-2.5 rounded-[16px] border border-dashed border-[var(--line-strong)] bg-[var(--tint)]/60 px-4 py-8 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-[var(--accent)]/12 text-[var(--accent-text)]">
                <Sparkles className="size-5" aria-hidden="true" />
              </span>
              <p className="text-[15px] font-bold text-[var(--ink)]">Bugün planlaşdırılmış seans yoxdur</p>
              <p className="max-w-[380px] text-[12.5px] leading-relaxed text-[var(--muted)]">
                {todayMarks.free + todayMarks.rest + todayMarks.busy > 0
                  ? <>Təqvimdəki bu günkü işarələriniz: <b className="text-[var(--good)]">{todayMarks.free} boş</b> · <b className="text-[var(--warn)]">{todayMarks.rest} istirahət</b> · <b className="text-[var(--alert)]">{todayMarks.busy} dolu</b> saat.</>
                  : 'Təqvimdəki saatlarınızı «Boş» işarələyin ki, müştərilər bron edə bilsin.'}
              </p>
              <button
                type="button"
                onClick={() => onGo('calendar')}
                className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-4 py-2 text-[12.5px] font-bold text-[var(--deep-ink)] transition-transform hover:opacity-90"
              >
                <CalendarClock className="size-3.5" aria-hidden="true" /> Təqvimi idarə et
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {todaySessions.map((s) => (
                <div key={s.id} className="flex items-center gap-3 rounded-[14px] border border-[var(--line)] bg-[var(--tint)] px-3.5 py-2.5">
                  <span className="w-[44px] shrink-0 text-right text-[12.5px] font-extrabold tabular-nums text-[var(--ink)]">{s.time}</span>
                  <span className="h-8 w-px shrink-0 bg-[var(--line-strong)]" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[13.5px] font-bold text-[var(--ink)]">{s.client.name}</p>
                      <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2 py-px text-[10.5px] font-semibold', STATUS_TONE[s.status])}>
                        <i className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                        {STATUS_LABEL[s.status] ?? s.status}
                      </span>
                      <span className="text-[11px] font-semibold text-[var(--muted)]">{s.format === 'online' ? 'Online' : 'Üz-üzə'}</span>
                    </div>
                    <p className="mt-0.5 truncate text-[12px] text-[var(--muted)]">{s.topic || (isDiet ? 'Qidalanma görüşü' : 'Seans')}</p>
                  </div>
                  <span className="hidden shrink-0 text-[12.5px] font-bold text-[var(--deep)] sm:block">{s.price} ₼</span>
                </div>
              ))}
              <button
                type="button"
                onClick={() => onGo('sessions')}
                className="w-full rounded-full border border-[var(--line)] bg-[var(--raised)] py-2 text-[12px] font-bold text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
              >
                Bütün seanslara bax
              </button>
            </div>
          )}
        </section>

        {/* Sağ sütun: bildirişlər + vəzifələr */}
        <div className="space-y-4 lg:col-span-2">
          <section className="pl-card p-5">
            <OzSectionTitle
              title="Son bildirişlər"
              right={unread > 0 ? (
                <span className="inline-flex items-center rounded-full bg-[var(--accent)]/15 px-2 py-0.5 text-[10.5px] font-extrabold text-[var(--accent-text)]">{unread} yeni</span>
              ) : undefined}
            />
            {notifs.length === 0 ? (
              <p className="px-1 text-[13px] text-[var(--muted)]">Bildiriş yoxdur.</p>
            ) : (
              <div className="space-y-0.5">
                {notifs.slice(0, 3).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => onGo('notifications')}
                    className="flex w-full items-start gap-2.5 rounded-[12px] px-2 py-2 text-left transition-colors hover:bg-[var(--tint)]"
                  >
                    <span className={cn('mt-[7px] size-1.5 shrink-0 rounded-full', n.read ? 'bg-[var(--line-strong)]' : 'bg-[var(--accent)]')} aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className={cn('block truncate text-[13px]', n.read ? 'font-semibold text-[var(--muted)]' : 'font-bold text-[var(--ink)]')}>{n.title}</span>
                      <span className="mt-0.5 block truncate text-[11.5px] text-[var(--muted)]/80">{prettyWhen(n.createdAt)}</span>
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onGo('notifications')}
                  className="mt-1 w-full rounded-full border border-[var(--line)] py-1.5 text-[11.5px] font-bold text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
                >
                  Hamısına bax
                </button>
              </div>
            )}
          </section>

          <section className="pl-card p-5">
            <OzSectionTitle
              title="Aktiv vəzifələrim"
              right={openTasks.length > 0 ? (
                <span className="inline-flex items-center rounded-full bg-[var(--tint)] px-2 py-0.5 text-[10.5px] font-extrabold text-[var(--muted)]">{openTasks.length}</span>
              ) : undefined}
            />
            {openTasks.length === 0 ? (
              <p className="px-1 text-[13px] text-[var(--muted)]">
                {tasks.length === 0 ? 'Hal-hazırda vəzifə yoxdur.' : 'Bütün vəzifələr tamamlanıb — əla!'}
              </p>
            ) : (
              <div className="space-y-0.5">
                {openTasks.slice(0, 3).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onGo('tasks')}
                    className="flex w-full items-start gap-2.5 rounded-[12px] px-2 py-2 text-left transition-colors hover:bg-[var(--tint)]"
                  >
                    <span className={cn('mt-[7px] size-1.5 shrink-0 rounded-full', PRIORITY_DOT[t.priority] ?? 'bg-[var(--line-strong)]')} aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-bold text-[var(--ink)]">{t.title}</span>
                      <span className="mt-0.5 block text-[11.5px] text-[var(--muted)]/80">{PRIORITY_AZ[t.priority] ?? 'Normal'} prioritet</span>
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onGo('tasks')}
                  className="mt-1 w-full rounded-full border border-[var(--line)] py-1.5 text-[11.5px] font-bold text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
                >
                  Hamısına bax
                </button>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Bu həftənin təqvimi — 7 günün icmalı */}
      <section className="pl-card p-5">
        <OzSectionTitle
          title="Bu həftənin təqvimi"
          right={<span className="tag">{prettyDate(days[0])} – {prettyDate(days[6])}</span>}
        />
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {days.map((d) => {
            const m = marksOf(d)
            const sess = sessions.filter((s) => s.date === d && s.status !== 'cancelled').length
            const isToday = d === todayKey
            const hasMarks = m.free + m.rest + m.busy > 0
            return (
              <button
                key={d}
                type="button"
                onClick={() => onGo('calendar')}
                className={cn(
                  'flex min-w-[86px] flex-1 flex-col items-center gap-1 rounded-[16px] border px-2 py-3 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-1)]',
                  isToday
                    ? 'border-[var(--accent)]/60 bg-[var(--accent)]/10'
                    : 'border-[var(--line)] bg-[var(--raised)] hover:border-[var(--line-strong)]',
                )}
              >
                <span className={cn('text-[9.5px] font-extrabold uppercase tracking-[0.12em]', isToday ? 'text-[var(--accent-text)]' : 'text-[var(--muted)]')}>
                  {wdOf(d)}
                </span>
                <span className={cn('text-[22px] font-extrabold leading-none tracking-tight', isToday ? 'text-[var(--accent-text)]' : 'text-[var(--ink)]')}>
                  {d.split('-')[2]}
                </span>
                {sess > 0 ? (
                  <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-[var(--deep)]/15 px-2 py-px text-[10px] font-extrabold text-[var(--deep)]">
                    <CalendarCheck className="size-2.5" aria-hidden="true" /> {sess} seans
                  </span>
                ) : (
                  <span className="mt-0.5 flex h-[17px] items-center gap-1">
                    {hasMarks ? (
                      <>
                        {m.free > 0 && <i className="size-1.5 rounded-full bg-[var(--good)]" aria-hidden="true" />}
                        {m.rest > 0 && <i className="size-1.5 rounded-full bg-[var(--warn)]" aria-hidden="true" />}
                        {m.busy > 0 && <i className="size-1.5 rounded-full bg-[var(--alert)]" aria-hidden="true" />}
                      </>
                    ) : (
                      <span className="text-[10px] text-[var(--muted)]/45">—</span>
                    )}
                  </span>
                )}
              </button>
            )
          })}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[var(--line)] pt-3 text-[11px] font-semibold text-[var(--muted)]">
          <span className="inline-flex items-center gap-1.5"><i className="size-1.5 rounded-full bg-[var(--good)]" aria-hidden="true" /> Boş saatlar</span>
          <span className="inline-flex items-center gap-1.5"><i className="size-1.5 rounded-full bg-[var(--warn)]" aria-hidden="true" /> İstirahət</span>
          <span className="inline-flex items-center gap-1.5"><i className="size-1.5 rounded-full bg-[var(--alert)]" aria-hidden="true" /> Dolu</span>
          <span className="inline-flex items-center gap-1.5"><i className="size-1.5 rounded-full bg-[var(--deep)]" aria-hidden="true" /> Seans günü</span>
        </div>
      </section>

      {/* Qısa keçidlər */}
      <div className="flex flex-wrap gap-2">
        {actions.map((a) => (
          <button
            key={a.label}
            type="button"
            onClick={() => onGo(a.tab)}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--raised)] px-4 py-2.5 text-[13px] font-bold text-[var(--ink)] shadow-[var(--shadow-1)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/50"
          >
            <span className="text-[var(--accent-text)]">{a.icon}</span> {a.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/** «B.e., 29 dek» formatlı bu gün çipi */
function todayChipOf(): string {
  const k = dateKey()
  return `${wdOf(k)}, ${prettyDate(k)}`
}

// ---------- Profil tabı ----------

function ProfileTab({ token, onVerified }: { token: string; onVerified: (v: boolean) => void }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Form sahələri
  const [photo, setPhoto] = useState('')
  const [title, setTitle] = useState('')
  const [about, setAbout] = useState('')
  const [education, setEducation] = useState('')
  const [certificates, setCertificates] = useState('')
  const [tags, setTags] = useState('')
  const [methods, setMethods] = useState('')
  const [ageGroups, setAgeGroups] = useState('ergen,yetkin')
  const [therapyFormat, setTherapyFormat] = useState('individual')
  const [sessionFormat, setSessionFormat] = useState('both')
  const [address, setAddress] = useState('')
  const [languages, setLanguages] = useState('Azərbaycan dili')
  const [price, setPrice] = useState(50)
  const [firstPrice, setFirstPrice] = useState(40)
  const [durationMin, setDurationMin] = useState(50)
  const [instagram, setInstagram] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [linkedin, setLinkedin] = useState('')
  const [youtube, setYoutube] = useState('')
  const [web, setWeb] = useState('')
  const [phone, setPhone] = useState('')
  const [verified, setVerified] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch('/api/psy/profile', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      const p = j.profile as PsyProfileData
      const me = j.me as { phone?: string | null } | undefined
      setVerified(p.verified)
      onVerified(p.verified)
      setPhoto(p.photo || '')
      setTitle(p.title || '')
      setAbout(p.about || '')
      setEducation(p.education || '')
      setCertificates(p.certificates || '')
      setTags(p.tags || '')
      setMethods(p.methods || '')
      setAgeGroups(p.ageGroups || 'ergen,yetkin')
      setTherapyFormat(p.therapyFormat || 'individual')
      setSessionFormat(p.sessionFormat || 'both')
      setAddress(p.address || '')
      setLanguages(p.languages || 'Azərbaycan dili')
      setPrice(p.price)
      setFirstPrice(p.firstPrice)
      setDurationMin(p.durationMin)
      setInstagram(p.instagram || '')
      setWhatsapp(p.whatsapp || '')
      setLinkedin(p.linkedin || '')
      setYoutube(p.youtube || '')
      setWeb(p.web || '')
      // telefon User cədvəlindədir — me-dən oxunur
      setPhone(me?.phone || '')
    } catch {
      // profil yoxdursa boş form göstərilir
    } finally {
      setLoading(false)
    }
  }, [token, onVerified])

  useEffect(() => { load() }, [load])

  const save = async () => {
    setSaving(true)
    try {
      const r = await fetch('/api/psy/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          photo,
          title, about, education, certificates, tags, methods, ageGroups,
          therapyFormat, sessionFormat, address, languages,
          price, firstPrice, durationMin,
          // sosial sahələr həmişə göndərilir ki, boşaldılanda silinə bilsin
          instagram, whatsapp, linkedin, youtube, web,
          phone: phone || '',
        }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Yadda saxlanmadı')
      toast({ title: 'Profil yadda saxlanıldı', description: 'Dəyişikliklər kartınızda dərhal görünür.' })
      await load()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'w-full rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none transition-colors focus:border-[var(--accent)]'
  const labelCls = 'block text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]'

  if (loading) return <div className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">Yüklənir...</div>

  // Hazır portfolio şəkilləri (bütün psixoloqlar üçün icazəli)
  const PHOTOS = [
    '/images/psixoloqlar/aysu.jpg',
    '/images/psixoloqlar/resad.jpg',
    '/images/psixoloqlar/leyla.jpg',
    '/images/psixoloqlar/tural.jpg',
    '/images/psixoloqlar/nermin.jpg',
    '/images/psixoloqlar/elshad.jpg',
    '/images/psixoloqlar/gunel.jpg',
    '/images/psixoloqlar/kamran.jpg',
  ]

  return (
    <div className="space-y-4">
      {!verified && (
        <div className="pl-card flex items-start gap-3 border-[var(--alert)]/40 p-4">
          <Ban className="mt-0.5 size-5 shrink-0 text-[var(--alert)]" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[14px] font-bold text-[var(--alert)]">Profiliniz hələ doğrulanmayıb</p>
            <p className="mt-0.5 text-[13px] leading-relaxed text-[var(--muted)]">
              Baş admin diplom və sertifikatlarınızı yoxlamadığı müddətcə profiliniz kataloqda görünmür və
              seans qəbul edilmir. Sənədlərinizi &quot;Doğrulama&quot; tabından yükləyin.
            </p>
          </div>
        </div>
      )}

      <div className="pl-card p-5">
        {/* Foto seçimi */}
        <p className={labelCls}>Foto</p>
        <div className="mt-2 flex items-center gap-2 overflow-x-auto pb-1">
          {/* Şəkilsiz — baş hərflər avatarı */}
          <button type="button" onClick={() => setPhoto('')} aria-label="Şəklsiz (baş hərflər)"
            className={cn('flex size-14 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
              photo === '' ? 'border-[var(--accent)] bg-[var(--accent)]/10' : 'border-[var(--line)] opacity-70 hover:opacity-100')}>
            <InitialsAvatar name="Şəkilsiz" size="sm" className="!h-9 !w-9 !text-[12px]" />
          </button>
          {PHOTOS.map((ph) => (
            <button key={ph} type="button" onClick={() => setPhoto(ph)} aria-label={`Şəkil: ${ph.split('/').pop()}`}
              className={cn('size-14 shrink-0 overflow-hidden rounded-full border-2 transition-colors',
                photo === ph ? 'border-[var(--accent)]' : 'border-[var(--line)] opacity-70 hover:opacity-100')}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ph} alt="" className="h-full w-full object-cover object-top" />
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--muted)]">
          Hazır portretlərdən birini seç və ya "şəkilsiz" burax — kartda adının baş hərfləri göstərilir.
        </p>

        <p className={cn(labelCls, 'mt-4')}>Unvan</p>
        <input value={title} onChange={(e) => setTitle(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="Məs. Kliniki psixoloq" />

        <p className={cn(labelCls, 'mt-4')}>Hakkında</p>
        <textarea value={about} onChange={(e) => setAbout(e.target.value)} rows={3} className={cn(inputCls, 'mt-1.5 resize-none')} placeholder="Özünüz və iş tərziniz haqqında qısa..." />

        <p className={cn(labelCls, 'mt-4')}>Təhsil</p>
        <textarea value={education} onChange={(e) => setEducation(e.target.value)} rows={2} className={cn(inputCls, 'mt-1.5 resize-none')} placeholder="Universitet, dərəcə, ixtisas..." />

        <p className={cn(labelCls, 'mt-4')}>Sertifikat və akreditasiyalar</p>
        <textarea value={certificates} onChange={(e) => setCertificates(e.target.value)} rows={2} className={cn(inputCls, 'mt-1.5 resize-none')} placeholder="Peşəkar birliklər, təlimlər..." />

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className={labelCls}>Çalışdığı alanlar (vergüllə)</p>
            <input value={tags} onChange={(e) => setTags(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="Anksiyete,Stress,Yuxu" />
          </div>
          <div>
            <p className={labelCls}>Terapi yöntemleri (vergüllə)</p>
            <input value={methods} onChange={(e) => setMethods(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="KDT,EMDR,Nəfəs terapiyası" />
          </div>
        </div>

        <p className={cn(labelCls, 'mt-4')}>Yaş grubu</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {[['uşaq', 'Uşaq'], ['ergen', 'Ergen'], ['yetkin', 'Yetkin']].map(([k, label]) => {
            const on = ageGroups.includes(k)
            return (
              <button key={k} type="button" className="filter" data-active={on}
                onClick={() => setAgeGroups(on ? ageGroups.split(',').filter((x) => x !== k).join(',') : [...ageGroups.split(',').filter(Boolean), k].join(','))}>
                {label}
              </button>
            )
          })}
        </div>

        <p className={cn(labelCls, 'mt-4')}>Terapi növü</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {[['individual', 'Bireysel'], ['couple', 'Çift terapisi'], ['both', 'Hər ikisi']].map(([k, label]) => (
            <button key={k} type="button" className="filter" data-active={therapyFormat === k} onClick={() => setTherapyFormat(k)}>{label}</button>
          ))}
        </div>

        <p className={cn(labelCls, 'mt-4')}>Seans formatı</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {[['online', 'Online'], ['inperson', 'Yüz üzə'], ['both', 'Hər ikisi']].map(([k, label]) => (
            <button key={k} type="button" className="filter" data-active={sessionFormat === k} onClick={() => setSessionFormat(k)}>{label}</button>
          ))}
        </div>

        {sessionFormat !== 'online' && (
          <>
            <p className={cn(labelCls, 'mt-4')}>Yüz üzə seans üçün ünvan</p>
            <input value={address} onChange={(e) => setAddress(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="Bakı, dəqiq ünvan..." />
          </>
        )}

        <p className={cn(labelCls, 'mt-4')}>Diller (vergüllə)</p>
        <input value={languages} onChange={(e) => setLanguages(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="Azərbaycan dili,English,Russian" />

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <p className={labelCls}>Seans ücreti (₼)</p>
            <input type="number" min={0} value={price} onChange={(e) => setPrice(Number(e.target.value))} className={cn(inputCls, 'mt-1.5')} />
          </div>
          <div>
            <p className={labelCls}>İlk seans ücreti (₼)</p>
            <input type="number" min={0} value={firstPrice} onChange={(e) => setFirstPrice(Number(e.target.value))} className={cn(inputCls, 'mt-1.5')} />
          </div>
          <div>
            <p className={labelCls}>Müddət (dəq)</p>
            <input type="number" min={20} max={180} value={durationMin} onChange={(e) => setDurationMin(Number(e.target.value))} className={cn(inputCls, 'mt-1.5')} />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className={labelCls}>Instagram</p>
            <input value={instagram} onChange={(e) => setInstagram(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="https://instagram.com/..." />
          </div>
          <div>
            <p className={labelCls}>WhatsApp nömrəsi</p>
            <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="+994 50 123 45 67" />
          </div>
          <div>
            <p className={labelCls}>LinkedIn</p>
            <input value={linkedin} onChange={(e) => setLinkedin(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="https://linkedin.com/in/..." />
          </div>
          <div>
            <p className={labelCls}>YouTube</p>
            <input value={youtube} onChange={(e) => setYoutube(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="https://youtube.com/@..." />
          </div>
          <div>
            <p className={labelCls}>Vebsayt</p>
            <input value={web} onChange={(e) => setWeb(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="https://..." />
          </div>
          <div>
            <p className={labelCls}>Telefon (profildə görünür)</p>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="+994 50 123 45 67" />
          </div>
        </div>

        <button type="button" disabled={saving} onClick={save}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--deep)] px-6 py-2.5 text-[14px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90 disabled:opacity-60">
          {saving && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          Profili yadda saxla
        </button>
      </div>
    </div>
  )
}

// ---------- Doğrulama tabı (diplom yükləmə — psixoloq + dietoloq) ----------

function VerifyTab({ token, base, onVerified }: { token: string; base: string; onVerified: (v: boolean) => void }) {
  const { toast } = useToast()
  const [docs, setDocs] = useState<PsyDocInfo[]>([])
  const [verified, setVerified] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const [previewDoc, setPreviewDoc] = useState<{ id: string; name: string; mime: string } | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')

  const load = useCallback(async () => {
    try {
      const r = await fetch(`${base}/profile`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
      const j = await r.json()
      if (r.ok) {
        setDocs(j.profile.docs ?? [])
        setVerified(j.profile.verified)
        onVerified(j.profile.verified)
      }
    } catch { /* yenidən cəhd növbəti yükləmədə */ }
  }, [token, base, onVerified])

  useEffect(() => { load() }, [load])

  const upload = async (file: File) => {
    if (file.size > 3 * 1024 * 1024) {
      toast({ title: 'Fayl çox böyükdür', description: 'Maksimum 3 MB.' })
      return
    }
    setUploading(true)
    try {
      const dataUrl = await new Promise<string>((res, rej) => {
        const fr = new FileReader()
        fr.onload = () => res(String(fr.result))
        fr.onerror = rej
        fr.readAsDataURL(file)
      })
      const r = await fetch(`${base}/docs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: file.name, mime: file.type || 'application/pdf', size: file.size, dataUrl }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Yüklənmədi')
      toast({ title: 'Sənəd yükləndi', description: `${file.name} — baş admin yoxlayacaq.` })
      await load()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Yüklənmədi' })
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const removeDoc = async (id: string) => {
    try {
      const r = await fetch(`${base}/docs?id=${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
      if (!r.ok) throw new Error((await r.json()).error)
      toast({ title: 'Sənəd silindi' })
      await load()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    }
  }

  const openDoc = async (d: { id: string; name: string; mime: string }) => {
    try {
      const r = await fetch(`${base}/docs?id=${d.id}`, { headers: { Authorization: `Bearer ${token}` } })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      setPreviewUrl(j.doc.dataUrl)
      setPreviewDoc(d)
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    }
  }

  return (
    <div className="space-y-4">
      <div className={cn('pl-card p-5', verified ? 'border-[var(--good)]/40' : 'border-[var(--accent)]/40')}>
        <div className="flex items-start gap-3">
          {verified
            ? <BadgeCheck className="mt-0.5 size-6 shrink-0 text-[var(--good)]" aria-hidden="true" />
            : <Upload className="mt-0.5 size-6 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />}
          <div>
            <p className="text-[15px] font-bold text-[var(--ink)]">
              {verified ? 'Profiliniz doğrulanıb ✓' : 'Diplom və sertifikatlarınızı yükləyin'}
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">
              {verified
                ? 'Profiliniz kataloqda görünür və seans qəbul edə bilərsiniz.'
                : 'Baş admin sənədləri yoxlayana qədər profiliniz gizli qalır və seans qəbul edilmir. PDF, JPG, PNG və ya WEBP (maks 3 MB). Sənədləri yalnız siz və baş admin görür.'}
            </p>
          </div>
        </div>
      </div>

      <div className="pl-card p-5">
        <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Yüklənmiş sənədlər</p>
        {docs.length === 0 ? (
          <p className="mt-3 text-[13.5px] text-[var(--muted)]">Hələ sənəd yükləməmisiniz.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {docs.map((d) => (
              <li key={d.id} className="flex items-center gap-3 rounded-[12px] border border-[var(--line)] p-3">
                <FileText className="size-5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-[var(--ink)]">{d.name}</p>
                  <p className="text-[11.5px] text-[var(--muted)]">{(d.size / 1024).toFixed(0)} KB · {prettyWhen(d.createdAt)}</p>
                </div>
                <button type="button" onClick={() => openDoc({ id: d.id, name: d.name, mime: d.mime })}
                  className="shrink-0 rounded-full bg-[var(--tint)] px-3 py-1.5 text-[12px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]">
                  Bax
                </button>
                <button type="button" onClick={() => removeDoc(d.id)} aria-label="Sənədi sil"
                  className="shrink-0 rounded-full p-2 text-[var(--muted)] transition-colors hover:bg-[var(--alert)]/10 hover:text-[var(--alert)]">
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-[14px] border-2 border-dashed border-[var(--line-strong)] px-4 py-5 text-[13.5px] font-semibold text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]">
          {uploading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Upload className="size-4" aria-hidden="true" />}
          {uploading ? 'Yüklənir...' : 'Sənəd seç (PDF / şəkil, maks 3 MB)'}
          <input ref={fileRef} type="file" accept=".pdf,image/jpeg,image/png,image/webp" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f) }} />
        </label>
      </div>

      {/* Sənəd önizləməsi */}
      {previewDoc && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={`Sənəd: ${previewDoc.name}`}>
          <div className="absolute inset-0 bg-black/55 backdrop-blur-[6px]" onClick={() => setPreviewDoc(null)} aria-hidden="true" />
          <div className="pl-modal-pop relative z-10 flex max-h-[88dvh] w-full max-w-[720px] flex-col overflow-hidden rounded-[20px] border border-[var(--line)] bg-[var(--bg)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-3.5">
              <p className="truncate text-[14.5px] font-bold">{previewDoc.name}</p>
              <button type="button" onClick={() => setPreviewDoc(null)} aria-label="Bağla"
                className="rounded-full bg-[var(--raised)] px-3 py-1.5 text-[12.5px] font-semibold text-[var(--muted)]">Bağla</button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto p-4">
              {previewDoc.mime.startsWith('image/') ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewUrl} alt={previewDoc.name} className="mx-auto max-h-[70dvh] rounded-[12px]" />
              ) : (
                <iframe src={previewUrl} title={previewDoc.name} className="h-[70dvh] w-full rounded-[12px]" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ---------- Təqvim tabı (psixoloq + dietoloq) — ÖZ idarəetməsi ----------
// Yeni dizayn: həftə zolağı + "firça" vəziyyət seçimi + ÜFÜQİ (eninə) saat toru —
// saatlar yuxarıdan aşağa deyil, soldan sağa sərilir, səhifə qısa və dolu görünür.
// Psixoloq/dietoloq ÖZÜ hər saatı 3 vəziyyətə salır: BOŞ / İSTİRahət / DOLU
// (və ya işarəni silir). Görüş saatları "seans" kartı kimi kilidli görünür.

type SlotState = 'free' | 'busy' | 'rest'
type Brush = SlotState | 'clear'

// Firça seçimləri — klikləməzdən əvvəl vəziyyəti seçirsən
const BRUSHES: { id: Brush; label: string; sub: string; icon: React.ReactNode; on: string }[] = [
  { id: 'free', label: 'Boş', sub: 'bron üçün açıq', icon: <Check className="size-4" aria-hidden="true" />, on: 'border-transparent bg-[var(--good)]/15 text-[var(--good)]' },
  { id: 'rest', label: 'İstirahət', sub: 'bron qapalı', icon: <Coffee className="size-4" aria-hidden="true" />, on: 'border-transparent bg-[var(--warn)]/15 text-[var(--warn)]' },
  { id: 'busy', label: 'Dolu', sub: 'başqa iş var', icon: <Ban className="size-4" aria-hidden="true" />, on: 'border-transparent bg-[var(--alert)]/15 text-[var(--alert)]' },
  { id: 'clear', label: 'Sil', sub: 'işarəni götür', icon: <Eraser className="size-4" aria-hidden="true" />, on: 'border-transparent bg-[var(--ink)]/10 text-[var(--ink)]' },
]

// Zaman xətti sətri — vəziyyətə görə görünüş
const STATE_ROW: Record<SlotState, { label: string; sub: string; cls: string; dot: string; text: string; icon: React.ReactNode }> = {
  free: {
    label: 'Boş', sub: 'müştəri bu saatı seçə bilər',
    cls: 'border-[var(--good)]/45 bg-[var(--good)]/10 hover:bg-[var(--good)]/20',
    dot: 'bg-[var(--good)]', text: 'text-[var(--good)]',
    icon: <Check className="size-4" aria-hidden="true" />,
  },
  rest: {
    label: 'İstirahət', sub: 'bron üçün qapalıdır',
    cls: 'border-[var(--warn)]/45 bg-[var(--warn)]/10 hover:bg-[var(--warn)]/20',
    dot: 'bg-[var(--warn)]', text: 'text-[var(--warn)]',
    icon: <Coffee className="size-4" aria-hidden="true" />,
  },
  busy: {
    label: 'Dolu', sub: 'bu saatda məşğulam',
    cls: 'border-[var(--alert)]/45 bg-[var(--alert)]/10 hover:bg-[var(--alert)]/20',
    dot: 'bg-[var(--alert)]', text: 'text-[var(--alert)]',
    icon: <Ban className="size-4" aria-hidden="true" />,
  },
}

function CalendarTab({ token, base }: { token: string; base: string }) {
  const { toast } = useToast()
  const [slots, setSlots] = useState<CalSlot[]>([])
  const [sessions, setSessions] = useState<PsySession[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [brush, setBrush] = useState<Brush>('free')
  const [weekStart, setWeekStart] = useState(() => mondayOf(dateKey()))
  const [selDay, setSelDay] = useState(() => dateKey())
  const [cancelAsk, setCancelAsk] = useState<PsySession | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  // Həftənin 7 günü
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart])
  const todayKey = dateKey()

  // İş günü 09:00-dan gecə 02:00-a qədər — 00:00–02:00 saatları həmin günün
  // axşamının davamı kimi SONDA göstərilir və elə həmin günə yazılır.
  const HOURS = useMemo(() => [
    ...Array.from({ length: 15 }, (_, i) => `${String(9 + i).padStart(2, '0')}:00`),
    '00:00', '01:00', '02:00',
  ], [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [r, rs] = await Promise.all([
        fetch(`${base}/calendar?from=${days[0]}&to=${days[6]}`, {
          headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
        }),
        fetch(`${base}/sessions`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' }),
      ])
      const j = await r.json().catch(() => null)
      const js = await rs.json().catch(() => null)
      if (r.ok) setSlots(j?.slots ?? [])
      if (rs.ok) setSessions(js?.sessions ?? [])
    } finally {
      setLoading(false)
    }
  }, [token, base, days])

  useEffect(() => { load() }, [load])

  const stateOf = (date: string, time: string): SlotState | undefined => {
    const s = slots.find((x) => x.date === date && x.time === time)
    if (!s) return undefined
    return s.note === 'istirahet' ? 'rest' : s.busy ? 'busy' : 'free'
  }

  const post = async (date: string, time: string, state: Brush) => {
    const r = await fetch(`${base}/calendar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ date, time, state }),
    })
    if (!r.ok) throw new Error('server')
  }

  /** Bir saata seçilmiş firçanı tətbiq et */
  const apply = async (date: string, time: string, state: Brush) => {
    setSaving(true)
    try {
      await post(date, time, state)
      await load()
    } catch {
      toast({ title: 'Xəta', description: 'Təqvim yenilənmədi' })
    } finally {
      setSaving(false)
    }
  }

  /** Bütün günə firçanı tətbiq et */
  const applyAll = async () => {
    setSaving(true)
    try {
      for (const h of HOURS) await post(selDay, h, brush)
      await load()
      const label = BRUSHES.find((b) => b.id === brush)!.label
      toast({
        title: 'Gün yeniləndi',
        description: brush === 'clear'
          ? `${prettyDate(selDay)} — bütün işarələr silindi.`
          : `${prettyDate(selDay)} — bütün saatlar «${label}» oldu.`,
      })
    } catch {
      toast({ title: 'Xəta', description: 'Təqvim yenilənmədi' })
    } finally {
      setSaving(false)
    }
  }

  const goWeek = (dir: 1 | -1) => {
    const ws = addDays(weekStart, dir * 7)
    setWeekStart(ws)
    const nd = Array.from({ length: 7 }, (_, i) => addDays(ws, i))
    if (!nd.includes(selDay)) setSelDay(nd.includes(todayKey) ? todayKey : nd[0])
  }

  const resetWeek = () => {
    setWeekStart(mondayOf(todayKey))
    setSelDay(todayKey)
  }

  /** Təqvimdəki seans kartını səbəblə ləğv et */
  const cancelSession = async (id: string, reason: string) => {
    setBusyId(id)
    try {
      const r = await fetch(`${base}/sessions/${id}/decide`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ decision: 'cancel', reason }),
      })
      if (!r.ok) throw new Error('server')
      toast({
        title: 'Seans ləğv edildi',
        description: 'Müştəriyə ləğv bildirişi və səbəb göndərildi.',
      })
      setCancelAsk(null)
      await load()
    } catch {
      toast({ title: 'Xəta', description: 'Ləğv alınmadı' })
    } finally {
      setBusyId(null)
    }
  }

  // Günün sayğacıları (seçilmiş gün üçün)
  const cnt = useMemo(() => {
    const c = { free: 0, rest: 0, busy: 0 }
    for (const s of slots) {
      if (s.date !== selDay) continue
      if (s.note === 'istirahet') c.rest += 1
      else if (s.busy) c.busy += 1
      else c.free += 1
    }
    return c
  }, [slots, selDay])

  // Zaman xətti sətirləri: saatlar + görüşlərin qeyri-standart dəqiqələri
  const wdMin = (t: string) => {
    const h = Number(t.slice(0, 2))
    const m = Number(t.slice(3, 5))
    return (h < 6 ? h + 24 : h) * 60 + m
  }
  const daySess = useMemo(
    () => sessions.filter((s) => s.date === selDay && s.status !== 'cancelled'),
    [sessions, selDay],
  )
  const rowTimes = useMemo(() => {
    const extra = daySess.map((s) => s.time).filter((t) => !HOURS.includes(t))
    return [...HOURS, ...Array.from(new Set(extra))].sort((a, b) => wdMin(a) - wdMin(b))
  }, [HOURS, daySess])
  const dayRows = rowTimes.filter((t) => wdMin(t) < 24 * 60)
  const nightRows = rowTimes.filter((t) => wdMin(t) >= 24 * 60)
  const nowHour = `${String(new Date().getHours()).padStart(2, '0')}:00`
  const brushLabel = BRUSHES.find((b) => b.id === brush)!.label

  /** Saat kartı (işarələnə bilən) — üfüqi torun bir üzüyü */
  const hourChip = (time: string) => {
    const st = stateOf(selDay, time)
    const info = st ? STATE_ROW[st] : null
    const isNow = selDay === todayKey && time === nowHour
    return (
      <button key={time} type="button" disabled={saving} onClick={() => apply(selDay, time, brush)}
        title={info ? info.sub : brush === 'clear' ? 'işarə yoxdur' : `«${brushLabel}» kimi işarələ`}
        className={cn(
          'group flex min-h-[62px] flex-col items-center justify-center gap-1.5 rounded-[14px] border px-1 py-2 text-center transition-all active:scale-[0.97] disabled:opacity-60 disabled:active:scale-100',
          info ? info.cls : 'border-[var(--line)] bg-[var(--bg)] hover:border-[var(--line-strong)] hover:bg-[var(--tint)]',
          isNow && 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg)]',
        )}>
        <span className={cn('text-[13px] font-extrabold tabular-nums leading-none', st ? 'text-[var(--ink)]' : 'text-[var(--muted)]/75')}>
          {time}
        </span>
        <span className={cn('flex min-w-0 items-center gap-1 px-1 text-[9.5px] font-extrabold leading-none', info ? info.text : 'text-[var(--muted)]/55')}>
          {info
            ? <><span className="[&_svg]:size-3">{info.icon}</span><span className="truncate">{info.label}</span></>
            : <span className="truncate">işarəsiz</span>}
        </span>
      </button>
    )
  }

  /** Seans kartı — kilidli; kliklə səbəb seçib ləğv etmək olar */
  const sessionChip = (time: string, s: PsySession) => {
    const active = s.status === 'pending' || s.status === 'accepted'
    const isNow = selDay === todayKey && time === nowHour
    return (
      <button key={`s-${s.id}`} type="button" onClick={() => active && setCancelAsk(s)}
        title={active ? 'Kliklə — səbəb seçib ləğv et' : s.topic || 'Seans'}
        aria-disabled={!active}
        className={cn('col-span-2 flex min-h-[62px] items-center gap-2 overflow-hidden rounded-[14px] border px-3 py-2 text-left transition-all',
          active
            ? 'border-[var(--deep)]/35 bg-[var(--deep)] text-[var(--deep-ink)] hover:opacity-90 active:scale-[0.99]'
            : 'cursor-default border-[var(--line)] bg-[var(--tint)] text-[var(--muted)]',
          isNow && 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg)]')}>
        <LockKeyhole className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
        <span className="shrink-0 text-[13px] font-extrabold tabular-nums leading-none">{time}</span>
        <span className="min-w-0 flex-1 truncate text-[12.5px] font-bold leading-tight">{s.client.name}</span>
        <span className={cn('shrink-0 rounded-full border px-1.5 py-px text-[8.5px] font-extrabold uppercase tracking-wide',
          active ? 'border-white/25 bg-white/10' : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)]')}>
          {STATUS_LABEL[s.status] ?? s.status}
        </span>
      </button>
    )
  }

  const chipsOf = (times: string[]) =>
    times.map((t) => {
      const sess = daySess.find((s) => s.time === t)
      return sess ? sessionChip(t, sess) : hourChip(t)
    })

  return (
    <div className="space-y-4">
      {/* 1) Gün başlığı + həftə zolağı */}
      <div className="pl-card p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="pl-eyebrow"><i aria-hidden="true" />Qəbul saatları — öz təqvimin</p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-tight sm:text-[22px]">
              {wdOf(selDay)}, {prettyDate(selDay)}
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--good)]/40 bg-[var(--good)]/10 px-2.5 py-1 text-[12px] font-bold text-[var(--good)]">
              <Check className="size-3.5" aria-hidden="true" /> {cnt.free} boş
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--warn)]/40 bg-[var(--warn)]/10 px-2.5 py-1 text-[12px] font-bold text-[var(--warn)]">
              <Coffee className="size-3.5" aria-hidden="true" /> {cnt.rest} istirahət
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--alert)]/40 bg-[var(--alert)]/10 px-2.5 py-1 text-[12px] font-bold text-[var(--alert)]">
              <Ban className="size-3.5" aria-hidden="true" /> {cnt.busy} dolu
            </span>
          </div>
        </div>

        {/* Həftə zolağı — 7 gün, hər birində işarə nöqtələri */}
        <div className="mt-4 flex items-center gap-1">
          <button type="button" onClick={() => goWeek(-1)} aria-label="Əvvəlki həftə"
            className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]">
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <div className="grid flex-1 grid-cols-7 gap-1">
            {days.map((d) => {
              const active = selDay === d
              const isToday = d === todayKey
              const c = { free: 0, rest: 0, busy: 0 }
              for (const s of slots) {
                if (s.date !== d) continue
                if (s.note === 'istirahet') c.rest += 1
                else if (s.busy) c.busy += 1
                else c.free += 1
              }
              return (
                <button key={d} type="button" onClick={() => setSelDay(d)} aria-pressed={active}
                  className={cn(
                    'flex flex-col items-center rounded-[12px] border py-2 transition-colors',
                    active
                      ? 'border-transparent bg-[var(--deep)] text-[var(--deep-ink)]'
                      : isToday
                        ? 'border-[var(--accent)]/60 bg-[var(--accent)]/10 hover:bg-[var(--accent)]/15'
                        : 'border-[var(--line)] hover:border-[var(--line-strong)]',
                  )}>
                  <span className={cn('text-[8.5px] font-extrabold uppercase tracking-[0.12em]', active ? 'opacity-75' : 'text-[var(--muted)]')}>
                    {wdOf(d)}
                  </span>
                  <span className="mt-0.5 text-[16px] font-extrabold leading-none tracking-tight">
                    {Number(d.split('-')[2])}
                  </span>
                  <span className="mt-1.5 flex h-[5px] items-center gap-[3px]" aria-hidden="true">
                    <i className={cn('size-[5px] rounded-full', c.free > 0 ? 'bg-[var(--good)]' : 'bg-transparent')} />
                    <i className={cn('size-[5px] rounded-full', c.rest > 0 ? 'bg-[var(--warn)]' : 'bg-transparent')} />
                    <i className={cn('size-[5px] rounded-full', c.busy > 0 ? 'bg-[var(--alert)]' : 'bg-transparent')} />
                  </span>
                </button>
              )
            })}
          </div>
          <button type="button" onClick={() => goWeek(1)} aria-label="Növbəti həftə"
            className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]">
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-3">
          <p className="text-[11px] font-medium text-[var(--muted)]">
            {prettyDate(days[0])} – {prettyDate(days[6])}
          </p>
          <button type="button" onClick={resetWeek}
            className="rounded-full bg-[var(--tint)] px-3 py-1 text-[11.5px] font-bold text-[var(--muted)] transition-colors hover:bg-[var(--line)] hover:text-[var(--ink)]">
            Bu həftə
          </button>
        </div>
      </div>

      {/* 2) Firça + zaman xətti */}
      <div className="pl-card p-4 sm:p-5">
        {/* Firça seçimi */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">
            Vəziyyəti seç — saatlara kliklə
          </p>
          <button type="button" disabled={saving} onClick={applyAll}
            className="rounded-full bg-[var(--deep)] px-3.5 py-1.5 text-[11.5px] font-bold text-[var(--deep-ink)] transition-opacity hover:opacity-90 disabled:opacity-60">
            {saving ? 'Yenilənir...' : brush === 'clear' ? 'Bütün günün işarələrini sil' : `Bütün günü «${brushLabel}» et`}
          </button>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {BRUSHES.map((b) => (
            <button key={b.id} type="button" onClick={() => setBrush(b.id)} aria-pressed={brush === b.id}
              className={cn(
                'flex items-center gap-2.5 rounded-[13px] border px-3 py-2.5 text-left transition-colors',
                brush === b.id ? b.on : 'border-[var(--line)] text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]',
              )}>
              <span className="shrink-0">{b.icon}</span>
              <span className="min-w-0">
                <span className="block text-[13px] font-extrabold leading-tight">{b.label}</span>
                <span className="mt-0.5 block truncate text-[10px] font-semibold uppercase tracking-wide opacity-70">{b.sub}</span>
              </span>
            </button>
          ))}
        </div>

        {/* Saat toru — üfüqi (eninə): saatlar soldan sağa sərilir */}
        {loading ? (
          <div className="flex items-center justify-center gap-2.5 py-8 text-[14px] font-medium text-[var(--muted)]">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Saatlar yüklənir...
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-4 gap-1.5 sm:grid-cols-5 lg:grid-cols-6">
            {chipsOf(dayRows)}
            {/* Gecə ayırıcısı — 00:00-dan sonra saatlar həmin günün davamıdır */}
            <div className="col-span-full flex items-center gap-2.5 px-1 pt-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--muted)]">
                <MoonStar className="size-3.5" aria-hidden="true" />
              </span>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">
                Gecə yarısı — günün davamı
              </span>
              <span className="h-px flex-1 bg-[var(--line)]" aria-hidden="true" />
            </div>
            {chipsOf(nightRows)}
          </div>
        )}

        <TipNote>
          Saatları <b>özün ayarlaya bilərsən</b>: yuxarıdan vəziyyəti seç (<b>Boş</b> — müştəri seçə bilər,
          <b> İstirahət</b> — qısa fasilə, <b> Dolu</b> — məşğul saat), sonra saat kartlarına kliklə.
          «Bütün günü» düyməsi seçilən vəziyyəti günün bütün saatlarına (09:00–02:00) tətbiq edir.
          Tünd seans kartına klikləsən — <b>səbəb seçib ləğv edə</b> bilərsən.
        </TipNote>
      </div>

      {/* Ləğv onay pəncərəsi — təqvimdən */}
      {cancelAsk && (
        <SessionCancelDialog s={cancelAsk} busy={busyId !== null}
          onClose={() => setCancelAsk(null)}
          onConfirm={(reason) => cancelSession(cancelAsk.id, reason)} />
      )}
    </div>
  )
}

// ---------- Seanslar tabı (psixoloq + dietoloq) ----------

function SessionsTab({ token, base, onChanged }: { token: string; base: string; onChanged: () => void }) {
  const { toast } = useToast()
  const [sessions, setSessions] = useState<PsySession[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [cancelAsk, setCancelAsk] = useState<PsySession | null>(null)
  const [postAsk, setPostAsk] = useState<PsySession | null>(null)
  const [tab, setTab] = useState<'pending' | 'accepted' | 'all'>('pending')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch(`${base}/sessions`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
      const j = await r.json()
      if (r.ok) setSessions(j.sessions ?? [])
    } finally {
      setLoading(false)
    }
  }, [token, base])

  useEffect(() => { load() }, [load])

  const decide = async (id: string, decision: 'accept' | 'cancel' | 'done', reason?: string) => {
    setBusyId(id)
    try {
      const r = await fetch(`${base}/sessions/${id}/decide`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ decision, reason }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Əməliyyat alınmadı')
      toast({
        title: decision === 'accept' ? 'Seans qəbul edildi' : decision === 'done' ? 'Seans bitdi' : 'Seans ləğv edildi',
        description: decision === 'accept'
          ? 'Müştəriyə təsdiq bildirişi göndərildi.'
          : decision === 'cancel'
            ? `Müştəriyə ləğv bildirişi göndərildi${reason ? ` — səbəb: «${reason}»` : ''}`
            : 'Gəlir hesabına düşdü.',
      })
      setCancelAsk(null)
      await load()
      onChanged()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    } finally {
      setBusyId(null)
    }
  }

  const pending = sessions.filter((s) => s.status === 'pending')
  const accepted = sessions.filter((s) => s.status === 'accepted')
  const done = sessions.filter((s) => s.status === 'done')
  const upcoming = accepted.filter((s) => s.date >= dateKey()).length
  const list = tab === 'pending' ? pending : tab === 'accepted' ? accepted : sessions

  /** Aktiv seansların tutduğu "tarix|saat" açarları — təxirə salma dialoqu üçün */
  const takenSlots = useMemo(() => {
    const set = new Set<string>()
    for (const x of sessions) if (x.status === 'pending' || x.status === 'accepted') set.add(`${x.date}|${x.time}`)
    return set
  }, [sessions])

  /** Qəbul edilmiş seansı təxirə sal — yeni tarix/saat, status eyni qalır */
  const postponeSession = async (id: string, newDate: string, newTime: string) => {
    setBusyId(id)
    try {
      const r = await fetch(`${base}/sessions/${id}/decide`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ decision: 'postpone', newDate, newTime }),
      })
      const j = await r.json().catch(() => null)
      if (!r.ok) throw new Error(j?.error || 'Təxirə salma alınmadı')
      toast({
        title: 'Seans təxirə salındı',
        description: `Yeni vaxt: ${wdOf(newDate)}, ${prettyDate(newDate)} · ${newTime}. Müştəriyə bildiriş göndərildi.`,
      })
      setPostAsk(null)
      await load()
      onChanged()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Təxirə salma alınmadı' })
    } finally {
      setBusyId(null)
    }
  }

  // Mini statistika — hamısı /sessions cavabından hesablanır (əlavə API lazım deyil)
  const stats: { icon: React.ReactNode; value: number; label: string; tone: string }[] = [
    { icon: <Bell className="size-4" aria-hidden="true" />, value: pending.length, label: 'Gözləyən sorğu', tone: 'bg-[var(--accent)]/15 text-[var(--accent-text)]' },
    { icon: <CalendarClock className="size-4" aria-hidden="true" />, value: upcoming, label: 'Yaxınlaşan seans', tone: 'bg-[var(--good)]/15 text-[var(--good)]' },
    { icon: <Check className="size-4" aria-hidden="true" />, value: accepted.length, label: 'Aktiv seans', tone: 'bg-[var(--deep)]/15 text-[var(--deep)]' },
    { icon: <CalendarCheck className="size-4" aria-hidden="true" />, value: done.length, label: 'Bitmiş seans', tone: 'bg-[var(--tint)] text-[var(--muted)]' },
  ]

  return (
    <div className="space-y-4">
      {/* Stat kartları */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((st) => (
          <div key={st.label} className="flex items-center gap-3 rounded-[16px] border border-[var(--line)] bg-[var(--tint)] px-3.5 py-3">
            <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-full', st.tone)}>{st.icon}</span>
            <div className="min-w-0">
              <p className="text-[20px] font-extrabold leading-none tracking-tight text-[var(--ink)]">{st.value}</p>
              <p className="mt-1 truncate text-[10.5px] font-bold uppercase tracking-wide text-[var(--muted)]">{st.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {([['pending', `Gözləyən (${pending.length})`], ['accepted', `Qəbul edilmiş (${accepted.length})`], ['all', `Hamısı (${sessions.length})`]] as const).map(([k, label]) => (
          <button key={k} type="button" className="filter" data-active={tab === k} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>

      {loading && (
        <div className="pl-card flex items-center justify-center gap-2.5 p-8 text-[14px] font-medium text-[var(--muted)]">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Seanslar yüklənir...
        </div>
      )}
      {!loading && list.length === 0 && (
        <div className="pl-card flex flex-col items-center gap-3 p-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent-text)]">
            <CalendarCheck className="size-6" aria-hidden="true" />
          </span>
          <p className="text-[15px] font-bold text-[var(--ink)]">Bu siyahıda seans yoxdur</p>
          <p className="max-w-[340px] text-[13px] leading-relaxed text-[var(--muted)]">
            Yeni randevu sorğuları gələndə burada görünəcək — müştərilər üçün təqviminizi açıq saxlayın.
          </p>
        </div>
      )}

      <div className="space-y-2.5">
        {list.map((s) => (
          <div key={s.id} className="pl-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[14.5px] font-bold text-[var(--ink)]">{s.client.name}</p>
                <span className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold', STATUS_TONE[s.status])}>
                  <i className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                  {STATUS_LABEL[s.status]}
                </span>
                <span className="tag shrink-0 border-[var(--line-strong)] text-[var(--muted)]">{s.format === 'online' ? 'Online' : 'Yüz üzə'}</span>
              </div>
              {/* Tarix + saat — üfüqi (eninə) bir sətirdə */}
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--tint)] px-2.5 py-0.5 text-[11.5px] font-bold text-[var(--ink)]">
                  <CalendarClock className="size-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                  {wdOf(s.date)}, {prettyDate(s.date)}
                </span>
                <span className="inline-flex items-center rounded-full border border-[var(--line)] px-2 py-0.5 text-[11.5px] font-bold text-[var(--ink)]">{s.time}</span>
                <span className="text-[13px] text-[var(--muted)]">{s.topic}</span>
              </div>
              {s.status === 'cancelled' && s.cancelReason && (
                <p className="mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-full border border-[var(--alert)]/35 bg-[var(--alert)]/8 px-2.5 py-1 text-[11.5px] font-semibold text-[var(--alert)]">
                  <Ban className="size-3 shrink-0" aria-hidden="true" /> Səbəb: {s.cancelReason}
                </p>
              )}
              {s.note && (
                <p className="mt-1.5 rounded-[10px] bg-[var(--tint)] px-3 py-2 text-[12.5px] italic leading-relaxed text-[var(--muted)]">
                  &quot;{s.note}&quot;
                </p>
              )}
              <p className="mt-1.5 flex items-center gap-1 text-[12px] text-[var(--muted)]">
                <Mail className="size-3" aria-hidden="true" /> {s.client.email}
              </p>
            </div>

            <div className="flex shrink-0 flex-row flex-wrap items-center gap-2 sm:flex-col sm:items-end">
              <p className="text-[16.5px] font-extrabold tracking-tight text-[var(--ink)]">
                {s.price} <span className="text-[12px] font-bold text-[var(--muted)]">₼</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
              {s.status === 'pending' && (
                <>
                  <button type="button" disabled={busyId === s.id} onClick={() => decide(s.id, 'accept')}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--good)]/15 px-3.5 py-1.5 text-[12.5px] font-bold text-[var(--good)] transition-colors hover:bg-[var(--good)]/25 disabled:opacity-50">
                    {busyId === s.id ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />} Qəbul et
                  </button>
                  <button type="button" disabled={busyId === s.id} onClick={() => setCancelAsk(s)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--alert)]/10 px-3.5 py-1.5 text-[12.5px] font-bold text-[var(--alert)] transition-colors hover:bg-[var(--alert)]/20 disabled:opacity-50">
                    <Ban className="size-3.5" /> Rədd et
                  </button>
                </>
              )}
              {s.status === 'accepted' && (
                <>
                  <button type="button" disabled={busyId === s.id} onClick={() => decide(s.id, 'done')}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-3.5 py-1.5 text-[12.5px] font-bold text-[var(--deep-ink)] transition-opacity hover:opacity-90 disabled:opacity-50">
                    <CalendarCheck className="size-3.5" /> Bitdi
                  </button>
                  <button type="button" disabled={busyId === s.id} onClick={() => setPostAsk(s)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/12 px-3.5 py-1.5 text-[12.5px] font-bold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent)]/22 disabled:opacity-50">
                    <History className="size-3.5" /> Təxirə sal
                  </button>
                  <button type="button" disabled={busyId === s.id} onClick={() => setCancelAsk(s)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--raised)] px-3.5 py-1.5 text-[12.5px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--alert)] disabled:opacity-50">
                    <CalendarX2 className="size-3.5" /> Ləğv et
                  </button>
                </>
              )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Ləğv onay pəncərəsi — hazır səbəblər + "Digər" */}
      {cancelAsk && (
        <SessionCancelDialog s={cancelAsk} busy={busyId !== null}
          onClose={() => setCancelAsk(null)}
          onConfirm={(reason) => decide(cancelAsk.id, 'cancel', reason)} />
      )}

      {/* Təxirə salma pəncərəsi — seanslar bölməsindən */}
      {postAsk && (
        <SessionPostponeDialog s={postAsk} busy={busyId !== null} taken={takenSlots}
          onClose={() => setPostAsk(null)}
          onConfirm={(nd, nt) => postponeSession(postAsk.id, nd, nt)} />
      )}
    </div>
  )
}

// ---------- Müştərilər + Gəlir (psixoloq + dietoloq) ----------

/** Recharts üçün xüsusi tooltip — panelin dilində, ₼ ilə */
function IncomeTooltip({ active, payload, label }: {
  active?: boolean; payload?: { value?: number | string }[]; label?: string | number
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-[10px] border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-[12px] font-bold text-[var(--ink)] shadow-lg">
      {label} · {payload[0]?.value ?? 0} ₼
    </div>
  )
}

function ClientsIncomeTab({ token, base, mode }: { token: string; base: string; mode: 'clients' | 'income' }) {
  const { toast } = useToast()
  const [stats, setStats] = useState<PsyStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [clientFilter, setClientFilter] = useState<'all' | 'new' | 'old'>('all')
  const [sessions, setSessions] = useState<PsySession[]>([])
  const [openId, setOpenId] = useState<string | null>(null)
  const [cancelAsk, setCancelAsk] = useState<PsySession | null>(null)
  const [postAsk, setPostAsk] = useState<PsySession | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch(`${base}/stats`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
      if (r.ok) setStats(await r.json())
      if (mode === 'clients') {
        const rs = await fetch(`${base}/sessions`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
        const js = await rs.json().catch(() => null)
        if (rs.ok) setSessions(js?.sessions ?? [])
      }
    } finally {
      setLoading(false)
    }
  }, [token, base, mode])

  useEffect(() => { load() }, [load])

  /** Müştərilər bölməsindən seansı səbəblə ləğv et */
  const cancelSession = async (id: string, reason: string) => {
    setBusyId(id)
    try {
      const r = await fetch(`${base}/sessions/${id}/decide`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ decision: 'cancel', reason }),
      })
      if (!r.ok) throw new Error('server')
      toast({
        title: 'Seans ləğv edildi',
        description: `Müştəriyə ləğv bildirişi göndərildi — səbəb: «${reason}»`,
      })
      setCancelAsk(null)
      await load()
    } catch {
      toast({ title: 'Xəta', description: 'Ləğv alınmadı' })
    } finally {
      setBusyId(null)
    }
  }

  /** Müştərilər bölməsindən seansı təxirə sal — yeni tarix/saat, status eyni qalır */
  const postponeSession = async (id: string, newDate: string, newTime: string) => {
    setBusyId(id)
    try {
      const r = await fetch(`${base}/sessions/${id}/decide`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ decision: 'postpone', newDate, newTime }),
      })
      const j = await r.json().catch(() => null)
      if (!r.ok) throw new Error(j?.error || 'Təxirə salma alınmadı')
      toast({
        title: 'Seans təxirə salındı',
        description: `Yeni vaxt: ${wdOf(newDate)}, ${prettyDate(newDate)} · ${newTime}. Müştəriyə bildiriş göndərildi.`,
      })
      setPostAsk(null)
      await load()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Təxirə salma alınmadı' })
    } finally {
      setBusyId(null)
    }
  }

  /** Aktiv (gözləyən/qəbul edilmiş) seansların tutduğu "tarix|saat" açarları */
  const takenSlots = useMemo(() => {
    const set = new Set<string>()
    for (const x of sessions) if (x.status === 'pending' || x.status === 'accepted') set.add(`${x.date}|${x.time}`)
    return set
  }, [sessions])

  /** Müştərinin seansları — əvvəlcə gələnlər (yaxınlaşan seanslar öndə) */
  const sessOf = (clientId: string) => {
    const list = sessions.filter((s) => s.client.id === clientId)
    return [...list].sort((a, b) => (a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date))).reverse()
  }

  if (loading) return <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Yüklənir...</div>
  if (!stats) return <div className="pl-card p-5 text-center text-[14px] text-[var(--alert)]">Statistika yüklənmədi.</div>

  if (mode === 'income') {
    // Aylıq gəlir sxemi — son 6 ay (API-dən; köhnə cavabda yoxdursa boş düşür)
    const hist = stats.income.history ?? []
    const curKey = dateKey().slice(0, 7)
    const chartData = hist.map((m) => ({ name: m.label, key: m.key, total: m.total }))
    const hasIncome = stats.income.total > 0
    const statusTotal = stats.status.pending + stats.status.accepted + stats.status.cancelled + stats.status.done
    const statusRows = ([
      ['Gözləyir', stats.status.pending, 'var(--muted)'],
      ['Qəbul edilmiş', stats.status.accepted, 'var(--accent)'],
      ['Ləğv', stats.status.cancelled, 'var(--alert)'],
      ['Bitmiş', stats.status.done, 'var(--good)'],
    ] as const).map(([label, n, color]) => ({
      label, n, color,
      pct: statusTotal ? Math.round((n / statusTotal) * 100) : 0,
    }))

    return (
      <div className="space-y-4">
        {/* Hero — ümumi gəlir + dövr kiçik statistikası */}
        <div className="relative overflow-hidden rounded-[20px] border border-[var(--line)] bg-[var(--deep)] p-5 text-[var(--deep-ink)]">
          <span className="pointer-events-none absolute -right-10 -top-14 size-40 rounded-full bg-white/10" aria-hidden="true" />
          <span className="pointer-events-none absolute -bottom-16 right-16 size-32 rounded-full bg-white/5" aria-hidden="true" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] opacity-80">
                <Wallet className="size-3.5" aria-hidden="true" />Ümumi gəlir
              </p>
              <p className="mt-2 text-[34px] font-extrabold leading-none tracking-tight">
                {stats.income.total} <span className="text-[20px] opacity-80">₼</span>
              </p>
              <p className="mt-2 text-[12px] font-medium opacity-75">Yalnız tamamlanmış (&quot;Bitdi&quot;) seanslardan hesablanır</p>
            </div>
            <div className="grid grid-cols-3 divide-x divide-white/15 rounded-[14px] border border-white/15 bg-white/5">
              {([['Bugün', stats.income.day], ['Həftə', stats.income.week], ['Ay', stats.income.month]] as const).map(([l, v]) => (
                <div key={l} className="flex flex-col items-center px-3.5 py-2.5">
                  <span className="text-[15.5px] font-extrabold leading-none">{v} ₼</span>
                  <span className="mt-1 text-[9.5px] font-bold uppercase tracking-[0.12em] opacity-75">{l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Aylıq gəlir — bar sxem (recharts) */}
        <div className="pl-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Aylıq gəlir — son 6 ay</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--good)]/10 px-2.5 py-0.5 text-[10.5px] font-bold text-[var(--good)]">
              <TrendingUp className="size-3" aria-hidden="true" /> Bu ay: {stats.income.month} ₼
            </span>
          </div>
          <div className="mt-3 h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 6, right: 4, bottom: 10, left: 4 }} barCategoryGap="28%">
                <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 6" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} dy={4}
                  tick={{ fontSize: 11, fontWeight: 700, fill: 'var(--muted)' }} />
                <YAxis width={38} tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: 'var(--muted)' }}
                  tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))} />
                <Tooltip content={<IncomeTooltip />} cursor={{ fill: 'var(--tint)' }} />
                <Bar dataKey="total" radius={[8, 8, 2, 2]} maxBarSize={42}>
                  {chartData.map((d) => (
                    <Cell key={d.key} fill="var(--accent)" fillOpacity={d.key === curKey ? 1 : 0.4} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {!hasIncome && (
            <p className="mt-2 text-center text-[12.5px] text-[var(--muted)]">
              Hələ tamamlanmış seans yoxdur — sxem seanslar &quot;Bitdi&quot; statusuna keçəndə dolacaq.
            </p>
          )}
        </div>

        {/* Seans statusları — proporsional sxem */}
        <div className="pl-card p-5">
          <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Seans sayı — statuslara görə</p>
          {statusTotal > 0 ? (
            <div className="mt-3 flex h-3.5 w-full overflow-hidden rounded-full">
              {statusRows.filter((r) => r.n > 0).map((r) => (
                <span key={r.label} style={{ width: `${r.pct}%`, backgroundColor: r.color }} className="h-full"
                  aria-label={`${r.label}: ${r.n}`} />
              ))}
            </div>
          ) : (
            <div className="mt-3 h-3.5 w-full rounded-full bg-[var(--tint)]" aria-hidden="true" />
          )}
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {statusRows.map((r) => (
              <div key={r.label} className="flex items-center gap-2.5 rounded-[12px] border border-[var(--line)] px-3 py-2.5">
                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: r.color }} aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[17px] font-extrabold leading-none text-[var(--ink)]">{r.n}</p>
                  <p className="mt-1 truncate text-[10.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
                    {r.label}{statusTotal > 0 && r.n > 0 ? ` · ${r.pct}%` : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--muted)]">
            Gəlir yalnız <span className="font-semibold text-[var(--ink)]">tamamlanmış</span> (&quot;Bitdi&quot;) seanslardan hesablanır —
            hər seansın bron anındakı profil qiyməti ilə.
          </p>
        </div>
      </div>
    )
  }

  const rows = clientFilter === 'new' ? stats.clients.rows.filter((c) => c.isNew)
    : clientFilter === 'old' ? stats.clients.rows.filter((c) => !c.isNew)
    : stats.clients.rows

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {[['Ümumi', stats.clients.total], ['Yeni', stats.clients.newCount], ['Əski', stats.clients.oldCount]].map(([l, v]) => (
          <div key={String(l)} className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
            <p className="text-2xl font-extrabold text-[var(--accent-text)]">{v}</p>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">{l}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {([['all', 'Hamısı'], ['new', 'Yeni'], ['old', 'Əski']] as const).map(([k, l]) => (
          <button key={k} type="button" className="filter" data-active={clientFilter === k} onClick={() => setClientFilter(k)}>{l}</button>
        ))}
      </div>

      <div className="space-y-2">
        {rows.length === 0 && <div className="pl-card p-5 text-center text-[13.5px] text-[var(--muted)]">Müştəri yoxdur.</div>}
        {rows.map((c) => {
          const open = openId === c.id
          const list = sessOf(c.id)
          return (
            <div key={c.id} className={cn('pl-card overflow-hidden transition-colors', open && 'border-[var(--accent)]/45')}>
              <div className="flex items-center gap-3 p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--deep)] text-[13px] font-bold text-[var(--deep-ink)]" aria-hidden="true">
                  {c.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-[var(--ink)]">{c.name}</p>
                  <p className="truncate text-[12px] text-[var(--muted)]">{c.email}</p>
                </div>
                {c.isNew && <span className="tag shrink-0 border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]">Yeni</span>}
                <span className="shrink-0 text-[12.5px] font-bold text-[var(--muted)]">{c.sessions} seans</span>
                {/* Seansları aç / bağla */}
                <button type="button" onClick={() => setOpenId(open ? null : c.id)} aria-pressed={open} aria-expanded={open}
                  title={open ? 'Seansları gizlət' : 'Seansları göstər'}
                  className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] transition-all hover:border-[var(--line-strong)] hover:text-[var(--ink)]">
                  <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
                </button>
              </div>

              {/* Müştərinin seansları — hər biri üfüqi tarix, ləğv düyməsi ilə */}
              {open && (
                <div className="space-y-1.5 border-t border-[var(--line)] bg-[var(--tint)]/60 p-3">
                  {list.length === 0 && (
                    <p className="px-2 py-1 text-[12.5px] text-[var(--muted)]">Bu müştərinin seansı yoxdur.</p>
                  )}
                  {list.map((s) => {
                    const cancellable = s.status === 'pending' || s.status === 'accepted'
                    return (
                      <div key={s.id} className="flex flex-wrap items-center gap-2 rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2">
                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--tint)] px-2.5 py-0.5 text-[11.5px] font-bold text-[var(--ink)]">
                          <CalendarClock className="size-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                          {wdOf(s.date)}, {prettyDate(s.date)} · {s.time}
                        </span>
                        <span className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold', STATUS_TONE[s.status])}>
                          {STATUS_LABEL[s.status]}
                        </span>
                        {s.status === 'cancelled' && s.cancelReason && (
                          <span className="min-w-0 truncate text-[11.5px] font-semibold text-[var(--alert)]">Səbəb: {s.cancelReason}</span>
                        )}
                        <span className="ml-auto flex shrink-0 flex-wrap items-center gap-1.5">
                          {cancellable ? (
                            <>
                              {s.status === 'accepted' && (
                                <button type="button" disabled={busyId === s.id} onClick={() => setPostAsk(s)}
                                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/12 px-3 py-1 text-[11.5px] font-bold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent)]/22 disabled:opacity-50">
                                  <History className="size-3.5" /> Təxirə sal
                                </button>
                              )}
                              <button type="button" disabled={busyId === s.id} onClick={() => setCancelAsk(s)}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--alert)]/10 px-3 py-1 text-[11.5px] font-bold text-[var(--alert)] transition-colors hover:bg-[var(--alert)]/20 disabled:opacity-50">
                                {busyId === s.id ? <Loader2 className="size-3.5 animate-spin" /> : <CalendarX2 className="size-3.5" />} Ləğv et
                              </button>
                            </>
                          ) : (
                            <span className="text-[11px] font-semibold text-[var(--muted)]/70">
                              {s.status === 'done' ? 'tamamlanıb' : '—'}
                            </span>
                          )}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
      <p className="text-[12px] leading-relaxed text-[var(--muted)]">
        &quot;Yeni&quot; — son 30 gün içində ilk seansı olan müştərilər. Müştəri kartını açıb <b>Gözləyir</b> / <b>Qəbul edilmiş</b> seansı
        səbəb seçərək <b>ləğv edə</b> və ya <b>Təxirə sal</b> düyməsi ilə yeni vaxta keçirə bilərsən.
      </p>

      {/* Ləğv onay pəncərəsi — müştərilər bölməsindən */}
      {cancelAsk && (
        <SessionCancelDialog s={cancelAsk} busy={busyId !== null}
          onClose={() => setCancelAsk(null)}
          onConfirm={(reason) => cancelSession(cancelAsk.id, reason)} />
      )}

      {/* Təxirə salma pəncərəsi — müştərilər bölməsindən */}
      {postAsk && (
        <SessionPostponeDialog s={postAsk} busy={busyId !== null} taken={takenSlots}
          onClose={() => setPostAsk(null)}
          onConfirm={(nd, nt) => postponeSession(postAsk.id, nd, nt)} />
      )}
    </div>
  )
}

// ---------- Bildirişlər tabı ----------

function NotificationsTab({ token, onRead }: { token: string; onRead: () => void }) {
  const [list, setList] = useState<Notif[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch('/api/notifications', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
      const j = await r.json()
      if (r.ok) {
        setList(j.notifications ?? [])
        onRead()
      }
    } finally {
      setLoading(false)
    }
  }, [token, onRead])

  useEffect(() => { load() }, [load])

  const markAll = async () => {
    await fetch('/api/notifications', { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } })
    await load()
  }

  const markOne = async (id: string) => {
    await fetch(`/api/notifications?id=${id}`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } })
    await load()
  }

  const unread = list.filter((n) => !n.read)
  const rows = filter === 'unread' ? unread : list

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" className="filter" data-active={filter === 'all'} onClick={() => setFilter('all')}>Hamısı ({list.length})</button>
        <button type="button" className="filter" data-active={filter === 'unread'} onClick={() => setFilter('unread')}>Oxunmamış ({unread.length})</button>
        {unread.length > 0 && (
          <button type="button" onClick={markAll} className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[var(--raised)] px-3.5 py-1.5 text-[12.5px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]">
            <Check className="size-3.5" /> Hamısını oxunmuş et
          </button>
        )}
      </div>

      {loading && <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Yüklənir...</div>}
      {!loading && rows.length === 0 && (
        <div className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">Bildiriş yoxdur.</div>
      )}

      <div className="space-y-2">
        {rows.map((n) => (
          <button key={n.id} type="button" onClick={() => !n.read && markOne(n.id)}
            className={cn('pl-card block w-full p-4 text-left transition-colors', !n.read && 'border-[var(--accent)]/40')}>
            <div className="flex items-start gap-3">
              <span className={cn('mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full',
                n.read ? 'bg-[var(--tint)] text-[var(--muted)]' : 'bg-[var(--accent)]/15 text-[var(--accent-text)]')} aria-hidden="true">
                <Bell className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className={cn('text-[14px]', n.read ? 'font-semibold text-[var(--muted)]' : 'font-bold text-[var(--ink)]')}>{n.title}</p>
                <p className="mt-0.5 text-[13px] leading-relaxed text-[var(--muted)]">{n.body}</p>
                <p className="mt-1 text-[11.5px] text-[var(--muted)]">{prettyWhen(n.createdAt)}</p>
              </div>
              {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[var(--accent)]" aria-label="Oxunmamış" />}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

// ---------- Vəzifələrim (psixoloq) ----------

function TasksTab({ token }: { token: string }) {
  const { toast } = useToast()
  const [tasks, setTasks] = useState<WTask[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch('/api/work', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
      const j = await r.json()
      if (r.ok) setTasks(j.tasks ?? [])
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => { load() }, [load])

  const progress = async (id: string, done: boolean, note?: string) => {
    setBusy(id)
    try {
      const r = await fetch(`/api/work/${id}/progress`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ done, note }),
      })
      if (!r.ok) throw new Error((await r.json()).error)
      toast({ title: done ? 'Vəzifə tamamlandı' : 'Qeyd yadda saxlanıldı' })
      await load()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    } finally {
      setBusy(null)
    }
  }

  const PRIORITY: Record<string, string> = { high: 'Yüksək', normal: 'Normal', low: 'Aşağı' }

  return (
    <div className="space-y-3">
      {loading && <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Yüklənir...</div>}
      {!loading && tasks.length === 0 && (
        <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Hal-hazırda vəzifə yoxdur.</div>
      )}
      {tasks.map((t) => {
        const myDone = t.myUpdates?.some((u) => u.done)
        return (
          <div key={t.id} className={cn('pl-card p-4', myDone && 'opacity-75')}>
            <div className="flex items-start gap-3">
              <span className={cn('mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full',
                myDone ? 'bg-[var(--good)]/15 text-[var(--good)]' : 'bg-[var(--tint)] text-[var(--muted)]')} aria-hidden="true">
                <ClipboardList className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className={cn('text-[14.5px] font-bold', myDone && 'line-through')}>{t.title}</p>
                  <span className="tag border-[var(--line-strong)] text-[var(--muted)]">{PRIORITY[t.priority]}</span>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">{t.description}</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {myDone ? (
                    <button type="button" disabled={busy === t.id} onClick={() => progress(t.id, false)}
                      className="rounded-full bg-[var(--raised)] px-3.5 py-1.5 text-[12.5px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]">
                      Yenidən aç
                    </button>
                  ) : (
                    <button type="button" disabled={busy === t.id} onClick={() => progress(t.id, true)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--good)]/15 px-3.5 py-1.5 text-[12.5px] font-bold text-[var(--good)] hover:bg-[var(--good)]/25">
                      {busy === t.id ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />} Tamamlandı
                    </button>
                  )}
                  <input placeholder="Qısa qeyd yazıb Enter basın..." maxLength={200}
                    onKeyDown={(e) => { if (e.key === 'Enter' && e.currentTarget.value.trim()) { progress(t.id, false, e.currentTarget.value.trim()); e.currentTarget.value = '' } }}
                    className="min-w-[180px] flex-1 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3.5 py-1.5 text-[12.5px] outline-none focus:border-[var(--accent)]" />
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ---------- ADMIN: İstifadəçilər ----------

function AdminUsersTab({ token }: { token: string }) {
  const { toast } = useToast()
  const [q, setQ] = useState('')
  const [rows, setRows] = useState<AdminUserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)

  const load = useCallback(async (search?: string) => {
    setLoading(true)
    try {
      const r = await fetch(`/api/admin/users${search ? `?q=${encodeURIComponent(search)}` : ''}`, {
        headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
      })
      const j = await r.json()
      if (r.ok) setRows(j.users ?? [])
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (!q) { load(); return }
    const t = setTimeout(() => load(q), 300)
    return () => clearTimeout(t)
  }, [q, load])

  const patch = async (id: string, data: Record<string, unknown>) => {
    setBusy(id)
    try {
      const r = await fetch('/api/admin/users', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id, ...data }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      toast({ title: 'Dəyişiklik yadda saxlanıldı' })
      await load(q || undefined)
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    } finally {
      setBusy(null)
    }
  }

  // Rol etiketləri və tonlar — mərkəzi reyestr (src/lib/roles.ts)
  const isStaff = (r: string) => (STAFF_ROLES as readonly string[]).includes(r)

  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2.5 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 transition-colors focus-within:border-[var(--accent)]">
        <Search className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ad və ya e-poçt axtar..." aria-label="İstifadəçi axtar"
          className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]" />
      </label>

      {loading && <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Yüklənir...</div>}

      <div className="space-y-2">
        {rows.map((u) => (
          <div key={u.id} className="pl-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--deep)] text-[13px] font-bold text-[var(--deep-ink)]" aria-hidden="true">
              {u.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[14px] font-bold text-[var(--ink)]">{u.name}</p>
                <span className={cn('tag shrink-0',
                  u.role === 'admin' ? 'border-[var(--deep)]/40 bg-[var(--deep)]/10 text-[var(--deep)]' :
                  isStaff(u.role) ? 'border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]' :
                  'border-[var(--line-strong)] text-[var(--muted)]')}>
                  {roleLabel(u.role)}
                </span>
                {(u.role === 'psychologist' || u.role === 'dietoloq') && (
                  <span className={cn('tag shrink-0',
                    (u.role === 'psychologist' ? u.psy?.verified : u.diet?.verified)
                      ? 'border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]'
                      : 'border-[var(--alert)]/40 bg-[var(--alert)]/10 text-[var(--alert)]')}>
                    {(u.role === 'psychologist' ? u.psy?.verified : u.diet?.verified) ? 'Doğrulanıb' : 'Gözləyir'}
                  </span>
                )}
              </div>
              <p className="mt-0.5 truncate text-[12.5px] text-[var(--muted)]">{u.email}</p>
              <p className="text-[11.5px] text-[var(--muted)]">Toplam seans: {u.totalSessions}</p>
            </div>

            {u.role !== 'admin' && (
              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                {/* ROL SEÇİMİ — yetkili rolları yalnız baş admin verir/geri alır */}
                <select
                  value={u.role}
                  disabled={busy === u.id}
                  onChange={(e) => { if (e.target.value !== u.role) patch(u.id, { role: e.target.value }) }}
                  aria-label={`${u.name} — rolunu dəyiş`}
                  title="Rol ver və ya geri al"
                  className="rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-[12.5px] font-semibold text-[var(--ink)] outline-none focus:border-[var(--accent)] disabled:opacity-50"
                >
                  <option value="user">İstifadəçi (rolu geri al)</option>
                  {STAFF_ROLES.map((r) => (
                    <option key={r} value={r}>{roleLabel(r)}</option>
                  ))}
                </select>
                {(u.role === 'psychologist' || u.role === 'dietoloq') && (
                  <button type="button" disabled={busy === u.id}
                    onClick={() => patch(u.id, { verified: !(u.role === 'psychologist' ? u.psy?.verified : u.diet?.verified) })}
                    className={cn('inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-bold disabled:opacity-50',
                      (u.role === 'psychologist' ? u.psy?.verified : u.diet?.verified)
                        ? 'bg-[var(--raised)] text-[var(--muted)]' : 'bg-[var(--good)]/15 text-[var(--good)] hover:bg-[var(--good)]/25')}>
                    <BadgeCheck className="size-3.5" /> {(u.role === 'psychologist' ? u.psy?.verified : u.diet?.verified) ? 'Onayı geri al' : 'Doğrula'}
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------- ADMIN: Doğrulamalar ----------

interface ApprovalRow {
  profileId: string; userId: string; name: string; email: string; title: string
  about: string; education: string; certificates: string; docs: PsyDocInfo[]
  expertise?: string
}

interface VerifiedRow { profileId: string; userId: string; name: string; title: string; docsCount: number }

function AdminApprovalsTab({ token }: { token: string }) {
  const { toast } = useToast()
  const [data, setData] = useState<{
    pending: ApprovalRow[]; verified: VerifiedRow[]
    dietPending: ApprovalRow[]; dietVerified: VerifiedRow[]
    totalSessions: number
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [preview, setPreview] = useState<{ id: string; name: string; mime: string } | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch('/api/admin/psy-approvals', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
      if (r.ok) setData(await r.json())
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => { load() }, [load])

  /** Onay ver/geri al — psixoloq və dietoloq (rol serverdə təyin olunur) */
  const approve = async (userId: string, verified: boolean, roleLabelShort: string) => {
    try {
      const r = await fetch('/api/admin/users', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: userId, verified }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      toast({ title: verified ? `${roleLabelShort} doğrulandı ✓` : 'Onay geri alındı', description: `${roleLabelShort}ə bildiriş göndərildi.` })
      await load()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    }
  }

  /** Sənəd önizləməsi — psixoloq və dietoloq sənədləri fərqli yollardadır */
  const openDoc = async (d: { id: string; name: string; mime: string }, docBase: string) => {
    try {
      const r = await fetch(`${docBase}/docs?id=${d.id}`, { headers: { Authorization: `Bearer ${token}` } })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      setPreviewUrl(j.doc.dataUrl)
      setPreview(d)
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    }
  }

  /** Gözləyən doğrulama kartı — psixoloq və dietoloq üçün ortaq */
  const renderPending = (p: ApprovalRow, docBase: string, roleShort: string) => (
    <div key={p.profileId} className="pl-card p-5">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-[15px] font-bold text-[var(--ink)]">{p.name}</p>
        <span className="tag border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]">{p.title}</span>
        <span className="tag border-[var(--line-strong)] text-[var(--muted)]">{roleShort}</span>
      </div>
      <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">{p.email}</p>
      {p.about && <p className="mt-2 text-[13px] leading-relaxed text-[var(--muted)]">{p.about}</p>}
      {p.education && <p className="mt-1 text-[12.5px] text-[var(--muted)]"><b>Təhsil:</b> {p.education}</p>}
      {p.certificates && <p className="mt-1 text-[12.5px] text-[var(--muted)]"><b>Sertifikatlar:</b> {p.certificates}</p>}
      {p.expertise && (
        <p className="mt-1 text-[12.5px] text-[var(--muted)]"><b>Uzmanlıq:</b> {p.expertise}</p>
      )}

      {p.docs.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {p.docs.map((d) => (
            <button key={d.id} type="button" onClick={() => openDoc({ id: d.id, name: d.name, mime: d.mime }, docBase)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--tint)] px-3 py-1.5 text-[12.5px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]">
              <FileText className="size-3.5" /> {d.name}
            </button>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-[12.5px] text-[var(--muted)]">Hələ sənəd yükləməyib.</p>
      )}

      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => approve(p.userId, true, roleShort)}
          className="rounded-full bg-[var(--good)]/15 px-5 py-2 text-[13.5px] font-bold text-[var(--good)] transition-colors hover:bg-[var(--good)]/25">
          Doğrula ✓
        </button>
        <button type="button" onClick={() => approve(p.userId, false, roleShort)}
          className="rounded-full bg-[var(--raised)] px-5 py-2 text-[13.5px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]">
          Onayı saxla
        </button>
      </div>
    </div>
  )

  if (loading) return <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Yüklənir...</div>
  if (!data) return null

  const noPending = data.pending.length === 0 && data.dietPending.length === 0

  return (
    <div className="space-y-4">
      {noPending && (
        <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Gözləyən doğrulama istəyi yoxdur.</div>
      )}

      {/* Psixoloq doğrulamaları */}
      {data.pending.map((p) => renderPending(p, '/api/psy', 'Psixoloq'))}
      {/* Dietoloq doğrulamaları */}
      {data.dietPending.map((p) => renderPending(p, '/api/diet', 'Dietoloq'))}

      {data.verified.length > 0 && (
        <>
          <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Doğrulanmış psixoloqlar</p>
          <div className="flex flex-wrap gap-1.5">
            {data.verified.map((v) => (
              <span key={v.profileId} className="tag border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]">
                {v.name} · {v.docsCount} sənəd
              </span>
            ))}
          </div>
        </>
      )}

      {data.dietVerified.length > 0 && (
        <>
          <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Doğrulanmış dietoloqlar</p>
          <div className="flex flex-wrap gap-1.5">
            {data.dietVerified.map((v) => (
              <span key={v.profileId} className="tag border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]">
                {v.name} · {v.docsCount} sənəd
              </span>
            ))}
          </div>
        </>
      )}

      {preview && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={`Sənəd: ${preview.name}`}>
          <div className="absolute inset-0 bg-black/55 backdrop-blur-[6px]" onClick={() => setPreview(null)} aria-hidden="true" />
          <div className="pl-modal-pop relative z-10 flex max-h-[88dvh] w-full max-w-[720px] flex-col overflow-hidden rounded-[20px] border border-[var(--line)] bg-[var(--bg)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-3.5">
              <p className="truncate text-[14.5px] font-bold">{preview.name}</p>
              <button type="button" onClick={() => setPreview(null)} className="rounded-full bg-[var(--raised)] px-3 py-1.5 text-[12.5px] font-semibold text-[var(--muted)]">Bağla</button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto p-4">
              {preview.mime.startsWith('image/') ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewUrl} alt={preview.name} className="mx-auto max-h-[70dvh] rounded-[12px]" />
              ) : (
                <iframe src={previewUrl} title={preview.name} className="h-[70dvh] w-full rounded-[12px]" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ---------- ADMIN: Vəzifə idarəsi ----------

function AdminTasksTab({ token }: { token: string }) {
  const { toast } = useToast()
  const [tasks, setTasks] = useState<WTask[]>([])
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [role, setRole] = useState('psychologist')
  const [priority, setPriority] = useState('normal')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch('/api/work', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
      const j = await r.json()
      if (r.ok) setTasks(j.tasks ?? [])
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => { load() }, [load])

  const create = async () => {
    if (!title.trim() || !description.trim()) {
      toast({ title: 'Ad və izah yazın' })
      return
    }
    setBusy(true)
    try {
      const r = await fetch('/api/admin/tasks', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ role, title: title.trim(), description: description.trim(), priority }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      toast({ title: 'Vəzifə yaradıldı' })
      setTitle(''); setDescription('')
      await load()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    } finally {
      setBusy(false)
    }
  }

  const remove = async (id: string) => {
    try {
      const r = await fetch(`/api/admin/tasks/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
      if (!r.ok) throw new Error((await r.json()).error)
      toast({ title: 'Vəzifə silindi' })
      await load()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    }
  }

  const PRIORITY: Record<string, string> = { high: 'Yüksək', normal: 'Normal', low: 'Aşağı' }
  const ROLE: Record<string, string> = {
    psychologist: 'Psixoloqlar', dietoloq: 'Dietoloqlar', trainer: 'İdman mütəxəssisləri',
    librarian: 'Kitablar kuratoru', all: 'Bütün yetkililər',
  }

  return (
    <div className="space-y-4">
      <div className="pl-card p-5">
        <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Yeni vəzifə</p>
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Vəzifənin adı"
            className="rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none focus:border-[var(--accent)]" />
          <select value={role} onChange={(e) => setRole(e.target.value)}
            className="rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none focus:border-[var(--accent)]">
            <option value="psychologist">Psixoloqlar üçün</option>
            <option value="dietoloq">Dietoloqlar üçün</option>
            <option value="trainer">İdman mütəxəssisləri üçün</option>
            <option value="librarian">Kitablar kuratoru üçün</option>
            <option value="all">Bütün yetkililər</option>
          </select>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Ətraflı izah — nə etməli..."
            className="resize-none rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none focus:border-[var(--accent)] sm:col-span-2" />
          <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2">
            {(['high', 'normal', 'low'] as const).map((p) => (
              <button key={p} type="button" className="filter" data-active={priority === p} onClick={() => setPriority(p)}>{PRIORITY[p]}</button>
            ))}
            <button type="button" disabled={busy} onClick={create}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-5 py-2 text-[13.5px] font-bold text-[var(--deep-ink)] hover:opacity-90 disabled:opacity-50">
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />} Əlavə et
            </button>
          </div>
        </div>
      </div>

      {loading && <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Yüklənir...</div>}
      <div className="space-y-2.5">
        {tasks.map((t) => (
          <div key={t.id} className="pl-card flex items-start gap-3 p-4">
            <ClipboardList className="mt-0.5 size-5 shrink-0 text-[var(--muted)]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[14.5px] font-bold">{t.title}</p>
                <span className="tag border-[var(--line-strong)] text-[var(--muted)]">{PRIORITY[t.priority]}</span>
                <span className="tag border-[var(--line-strong)] text-[var(--muted)]">{ROLE[t.role] ?? roleLabel(t.role)}</span>
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">{t.description}</p>
              {t.updates.length > 0 && (
                <p className="mt-1.5 flex items-center gap-1 text-[11.5px] text-[var(--good)]">
                  <Check className="size-3" /> {t.updates.filter((u) => u.done).length} tamamlandı · {t.updates.length} gedişat
                </p>
              )}
            </div>
            <button type="button" onClick={() => remove(t.id)} aria-label="Vəzifəni sil"
              className="shrink-0 rounded-full p-2 text-[var(--muted)] hover:bg-[var(--alert)]/10 hover:text-[var(--alert)]">
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------- ADMIN: Statistika ----------

function AdminOverviewTab({ token }: { token: string }) {
  const [totalSessions, setTotalSessions] = useState<number | null>(null)
  const [users, setUsers] = useState<AdminUserRow[]>([])
  const [pendingCount, setPendingCount] = useState(0)

  useEffect(() => {
    fetch('/api/admin/psy-approvals', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setTotalSessions(d.totalSessions)
          setPendingCount((d.pending?.length ?? 0) + (d.dietPending?.length ?? 0))
        }
      })
      .catch(() => {})
    fetch('/api/admin/users', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setUsers(d.users ?? []))
      .catch(() => {})
  }, [token])

  // GİZLİLİK: baş admin YALNIZ toplam seans sayını görür
  const counts = {
    users: users.filter((u) => u.role === 'user').length,
    psy: users.filter((u) => u.role === 'psychologist').length,
    diet: users.filter((u) => u.role === 'dietoloq').length,
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[['Toplam seans', totalSessions ?? '—'], ['İstifadəçi', counts.users], ['Psixoloq', counts.psy], ['Dietoloq', counts.diet], ['Gözləyən onay', pendingCount]].map(([l, v]) => (
          <div key={String(l)} className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
            <p className="text-2xl font-extrabold text-[var(--accent-text)]">{v}</p>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">{l}</p>
          </div>
        ))}
      </div>
      <TipNote>
        Gizlilik qaydasına görə baş admin yalnız ÜMUMİ seans sayını görür — kimin hansı mütəxəssisdən
        randevu aldığı yalnız o müştəri və mütəxəssis üçün görünür. Danışan anketləri və yemək
        planları isə heç kimə, hətta baş adminə də görünmür — yalnız danışan və öz dietoloqu.
      </TipNote>
    </div>
  )
}

// ---------- Əsas görünüş ----------

export default function OzIsimView() {
  const authUser = usePreLife((s) => s.authUser)
  const authToken = usePreLife((s) => s.authToken)
  const logout = usePreLife((s) => s.logout)
  const setUnread = usePreLife((s) => s.setUnread)
  // Panel tabı STORE-dan idarə olunur — sidebar menyu ilə sinxrondur
  const ozTab = usePreLife((s) => s.ozTab)
  const setOzTab = usePreLife((s) => s.setOzTab)
  const [psyVerified, setPsyVerified] = useState<boolean | null>(null)
  // Adi istifadəçinin kulubu varsa (təsisçi) — kiçik kulub paneli görünür
  const [hasClubs, setHasClubs] = useState<boolean | null>(null)

  useEffect(() => {
    setPsyVerified(authUser?.psyVerified ?? authUser?.dietVerified ?? null)
  }, [authUser?.psyVerified, authUser?.dietVerified])

  useEffect(() => {
    if (!authUser || !authToken) return
    if (isStaffRole(authUser.role)) { setHasClubs(false); return }
    hasFoundedClubs(authToken).then(setHasClubs)
  }, [authUser, authToken])

  // Rol dəyişəndə (məs. baş admin girəndə 'sessions' etibarsızdır) tabı rolun
  // ilk bölməsinə qaytar — sidebar vurğusu ilə panel arasında uyğunsuzluq qalmasın
  useEffect(() => {
    if (!authUser) return
    const t = tabsForRole(authUser.role)
    if (!t.some((x) => x.id === ozTab)) setOzTab(t[0].id)
  }, [authUser, ozTab, setOzTab])

  const refreshUnread = useCallback(() => {
    if (!authToken) return
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${authToken}` }, cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d?.me) setUnread(d.unread ?? 0) })
      .catch(() => {})
  }, [authToken, setUnread])

  if (!authUser || !authToken) {
    return (
      <div>
        <ViewHeader eyebrow="PreLife · Yetkili paneli" title="Öz İşim" sub="Bu bölmə giriş tələb edir" />
        <LockedCard me={null} />
      </div>
    )
  }
  // GİZLİLİK/QAPU: adi istifadəçi panelə girməz — AMMA kulub təsisçisiydisə
  // onaylanmış kulubu üçün kiçik panel açılır (bölmə 7: "onaydan sonra kurucuya
  // yalnız o kulüp için panel açılır"). Server tərəfdə də qorunur.
  if (!isStaffRole(authUser.role)) {
    if (hasClubs) {
      return (
        <div>
          <ViewHeader eyebrow="PreLife · Kulub təsisçisi" title="Öz İşim — Kulublarım" sub="Onaylanmış kulubunuz üçün idarə paneli" right={
            <button
              type="button"
              onClick={async () => {
                if (authToken) await fetch('/api/auth/me', { method: 'POST', headers: { Authorization: `Bearer ${authToken}` } }).catch(() => {})
                logout()
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2 text-[13px] font-semibold text-[var(--muted)] shadow-[var(--shadow-1)] transition-colors hover:text-[var(--ink)]"
            >
              <LogOut className="size-3.5" aria-hidden="true" /> Çıxış
            </button>
          } />
          <FounderClubsTab token={authToken} />
        </div>
      )
    }
    return (
      <div>
        <ViewHeader eyebrow="PreLife · Yetkili paneli" title="Öz İşim" sub="Yetkililər və baş admin paneli" />
        <LockedCard me={authUser} />
      </div>
    )
  }

  const isAdmin = authUser.role === 'admin'
  const isPsy = authUser.role === 'psychologist'
  const isDiet = authUser.role === 'dietoloq'
  const isSalon = authUser.role === 'salon'
  const isSatici = authUser.role === 'satici'
  const isMekan = authUser.role === 'mekan'
  const isLibrarian = authUser.role === 'librarian'
  // API baza yolu: psixoloq → /api/psy, dietoloq → /api/diet (ümumi tablar eynidir)
  const base = isDiet ? '/api/diet' : '/api/psy'
  const tabs = tabsForRole(authUser.role)
  const activeTab = tabs.some((t) => t.id === ozTab) ? (ozTab as PsyTab | DietTab | AdminTab | StaffTab | SalonTab | SaticiTab | MekanTab | LibTab) : tabs[0].id
  const setTab = (t: PsyTab | DietTab | AdminTab | StaffTab | SalonTab | SaticiTab | MekanTab | LibTab) => setOzTab(t as string)
  // Hero-dakı "bugün" çipi: "B.e., 29 dek"
  const todayKey = dateKey()
  const todayChip = `${wdOf(todayKey)}, ${prettyDate(todayKey)}`
  const unread = usePreLife((s) => s.unread)

  return (
    <div>
      {/* Panel başlığı — hero kart: saata görə salamlama + rol çipi + bugün çipi + çıxış */}
      <header className="relative mb-5 overflow-hidden rounded-[var(--r-xl)] border border-[var(--line)] shadow-[var(--shadow-1)]">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(130% 170% at 88% -25%, color-mix(in srgb, var(--accent) 24%, transparent) 0%, transparent 55%), linear-gradient(125deg, color-mix(in srgb, var(--accent) 8%, var(--bg)) 0%, var(--bg) 58%)',
          }}
        />
        {/* Dekorativ halqalar + nöqtə şəbəkəsi — «boş» görünüşü aradan qaldırır */}
        <div aria-hidden="true" className="absolute -right-24 -top-28 size-72 rounded-full border border-[var(--line-strong)]/50" />
        <div aria-hidden="true" className="absolute -right-10 -top-14 size-40 rounded-full border border-[var(--line-strong)]/40" />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 opacity-50"
          style={{
            backgroundImage: 'radial-gradient(color-mix(in srgb, var(--ink) 9%, transparent) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
            maskImage: 'linear-gradient(to top, black, transparent)',
            WebkitMaskImage: 'linear-gradient(to top, black, transparent)',
          }}
        />
        {/* Mobil: 2 sətir (avatar+mətn / çiplər) · Desktop: tək sətir — üst-üstə düşmə olmasın */}
        <div className="relative z-10 flex flex-col gap-4 p-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6 sm:p-6">
          <div className="flex min-w-0 items-center gap-4 sm:min-w-[240px] sm:flex-1">
            <InitialsAvatar name={authUser.name} size="lg" className="ring-4 ring-[var(--bg)]" />
            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
                <BadgeCheck className="size-3.5" aria-hidden="true" />
                {roleLabel(authUser.role)} paneli
              </span>
              <h1 className="pl-display mt-2 truncate">{greetOf()}, {authUser.name.split(' ')[0]}</h1>
              <p className="mt-1.5 text-[13.5px] font-medium text-[var(--muted)]">
                {(isPsy || isDiet) && activeTab === 'overview' && (
                  <>Bugünkü vəziyyətiniz aşağıdadır — {unread > 0
                    ? <b className="text-[var(--accent-text)]">{unread} oxunmamış bildirişiniz</b>
                    : 'yeni bildirişiniz yoxdur'}.</>
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg)]/70 px-3 py-1.5 text-[12px] font-semibold text-[var(--muted)] backdrop-blur">
              <CalendarClock className="size-3.5" aria-hidden="true" />
              {todayChip}
            </span>
            <button
              type="button"
              onClick={async () => {
                if (authToken) await fetch('/api/auth/me', { method: 'POST', headers: { Authorization: `Bearer ${authToken}` } }).catch(() => {})
                logout()
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2 text-[13px] font-semibold text-[var(--muted)] shadow-[var(--shadow-1)] transition-colors hover:text-[var(--ink)]"
            >
              <LogOut className="size-3.5" aria-hidden="true" /> Çıxış
            </button>
          </div>
        </div>
      </header>

      {(!isAdmin && (isPsy || isDiet)) && psyVerified === false && activeTab !== 'verify' && (
        <div className="pl-card mb-4 flex items-center gap-3 border-[var(--alert)]/40 p-4">
          <BadgeCheck className="size-5 shrink-0 text-[var(--alert)]" aria-hidden="true" />
          <p className="min-w-0 flex-1 text-[13px] leading-relaxed text-[var(--muted)]">
            Profiliniz hələ doğrulanmayıb —{' '}
            <button type="button" className="font-bold text-[var(--accent-text)] underline" onClick={() => setTab('verify')}>
              sənədləri yükləyin
            </button>.
          </p>
        </div>
      )}

      {/* Tab «dok»u — seqment üslubunda; "Seanslar" və "Gəlir" burada
          göstərilmir (sidebar-da 1 yerdə var), "İcmal" isə ilk tabdır */}
      <nav className="mb-4 flex flex-wrap gap-1.5 rounded-[20px] border border-[var(--line)] bg-[var(--tint)] p-1.5" aria-label="Panel bölmələri">
        {tabs.filter((t) => !HIDDEN_PILL_TABS.has(t.id)).map((t) => {
          const active = activeTab === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-bold transition-all',
                active
                  ? 'bg-[var(--ink)] text-[var(--bg)] shadow-[var(--shadow-1)]'
                  : 'text-[var(--muted)] hover:bg-[var(--raised)] hover:text-[var(--ink)]',
              )}
            >
              {t.icon} {t.label}
              {t.id === 'notifications' && unread > 0 && (
                <span className={cn(
                  'ml-0.5 inline-flex items-center justify-center rounded-full px-1.5 text-[10.5px] font-extrabold leading-[18px]',
                  active ? 'bg-white/20' : 'bg-[var(--accent)]/20 text-[var(--accent-text)]',
                )}>
                  {unread}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      <div>
        {isAdmin ? (
          activeTab === 'users' ? <AdminUsersTab token={authToken} />
          : activeTab === 'approvals' ? <AdminApprovalsTab token={authToken} />
          : activeTab === 'gyms' ? <AdminGymsTab token={authToken} />
          : activeTab === 'places' ? <AdminPlacesTab token={authToken} />
          : activeTab === 'clubs' ? <AdminClubsTab token={authToken} />
          : activeTab === 'tasks' ? <AdminTasksTab token={authToken} />
          : <AdminOverviewTab token={authToken} />
        ) : isPsy ? (
          activeTab === 'overview' ? <OzOverviewTab token={authToken} base={base} isDiet={false} onGo={(t) => setTab(t)} />
          : activeTab === 'profile' ? <ProfileTab token={authToken} onVerified={setPsyVerified} />
          : activeTab === 'verify' ? <VerifyTab token={authToken} base={base} onVerified={setPsyVerified} />
          : activeTab === 'calendar' ? <CalendarTab token={authToken} base={base} />
          : activeTab === 'sessions' ? <SessionsTab token={authToken} base={base} onChanged={refreshUnread} />
          : activeTab === 'clients' ? <ClientsIncomeTab token={authToken} base={base} mode="clients" />
          : activeTab === 'income' ? <ClientsIncomeTab token={authToken} base={base} mode="income" />
          : activeTab === 'notifications' ? <NotificationsTab token={authToken} onRead={() => setUnread(0)} />
          : <TasksTab token={authToken} />
        ) : isDiet ? (
          // DİETOLOQ — psixoloq panelindəki hər şey + anketlər + yemək planları
          activeTab === 'overview' ? <OzOverviewTab token={authToken} base={base} isDiet onGo={(t) => setTab(t)} />
          : activeTab === 'profile' ? <DietProfileTab token={authToken} onVerified={setPsyVerified} />
          : activeTab === 'verify' ? <VerifyTab token={authToken} base={base} onVerified={setPsyVerified} />
          : activeTab === 'calendar' ? <CalendarTab token={authToken} base={base} />
          : activeTab === 'sessions' ? <SessionsTab token={authToken} base={base} onChanged={refreshUnread} />
          : activeTab === 'clients' ? <ClientsIncomeTab token={authToken} base={base} mode="clients" />
          : activeTab === 'income' ? <ClientsIncomeTab token={authToken} base={base} mode="income" />
          : activeTab === 'plans' ? <DietPlansTab token={authToken} />
          : activeTab === 'surveys' ? <DietSurveysTab token={authToken} />
          : activeTab === 'notifications' ? <NotificationsTab token={authToken} onRead={() => setUnread(0)} />
          : <TasksTab token={authToken} />
        ) : isSalon ? (
          // SALON SAHİBİ — salon + ekipman + antrenor + market (bölmə 4 + 5)
          activeTab === 'salon' ? <SalonInfoTab token={authToken} />
          : activeTab === 'equipment' ? <EquipmentTab token={authToken} />
          : activeTab === 'trainers' ? <TrainersTab token={authToken} />
          : activeTab === 'products' ? <MyProductsTab token={authToken} />
          : activeTab === 'orders' ? <SellerOrdersTab token={authToken} onChanged={refreshUnread} />
          : activeTab === 'stats' ? <SalesStatsTab token={authToken} />
          : activeTab === 'notifications' ? <NotificationsTab token={authToken} onRead={() => setUnread(0)} />
          : <TasksTab token={authToken} />
        ) : isSatici ? (
          // SATICI — market (bölmə 5)
          activeTab === 'products' ? <MyProductsTab token={authToken} />
          : activeTab === 'orders' ? <SellerOrdersTab token={authToken} onChanged={refreshUnread} />
          : activeTab === 'stats' ? <SalesStatsTab token={authToken} />
          : activeTab === 'notifications' ? <NotificationsTab token={authToken} onRead={() => setUnread(0)} />
          : <TasksTab token={authToken} />
        ) : isMekan ? (
          // OXU MƏKÂNI SAHİBİ (bölmə 8)
          activeTab === 'places' ? <MyPlacesTab token={authToken} />
          : activeTab === 'notifications' ? <NotificationsTab token={authToken} onRead={() => setUnread(0)} />
          : <TasksTab token={authToken} />
        ) : isLibrarian ? (
          // YARIM ADMİN — kitabxana + kulub onayları (bölmə 6 + 7)
          activeTab === 'library' ? <LibraryTab token={authToken} />
          : activeTab === 'clubs' ? <AdminClubsTab token={authToken} />
          : activeTab === 'notifications' ? <NotificationsTab token={authToken} onRead={() => setUnread(0)} />
          : <TasksTab token={authToken} />
        ) : (
          // İdman / köhnə trainer — ümumi yetkili tabları
          activeTab === 'tasks' ? <TasksTab token={authToken} />
          : <NotificationsTab token={authToken} onRead={() => setUnread(0)} />
        )}
      </div>
    </div>
  )
}
