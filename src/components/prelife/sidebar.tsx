'use client'

import { useEffect, useRef, useState } from 'react'
import { Logo } from './logo'
import { usePreLife, type ViewId } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { useMounted } from '@/hooks/use-mounted'
import {
  Dumbbell, Apple, Brain, BookOpen, Crown, Moon, Settings, Menu, ChevronDown,
  Droplets, CalendarCheck, Sun, PanelLeftClose, PanelLeftOpen,
  UserRound, BriefcaseBusiness, Bell, LogOut,
} from 'lucide-react'
import { WEEK_PLAN, todayDayIndex } from '@/lib/data'
import { isStaffRole, roleLabel } from '@/lib/roles'

interface NavGroup {
  id: string
  label: string
  hint: string
  icon: React.ReactNode
  items: { id: ViewId; label: string }[]
  /** Yalnız psixoloq və baş admin üçün görünən bölmə */
  staffOnly?: boolean
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'oz-isim',
    label: 'Öz İşim',
    hint: 'Yetkili paneli',
    icon: <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />,
    items: [{ id: 'oz-isim', label: 'Panelim' }],
    staffOnly: true,
  },
  {
    id: 'idman',
    label: 'İdman',
    hint: 'Plan · zallar · market',
    icon: <Dumbbell className="h-4 w-4" aria-hidden="true" />,
    items: [
      { id: 'plan', label: 'Plan' },
      { id: 'inkisaf', label: 'İnkişaf' },
      { id: 'zallar', label: 'Zallar' },
      { id: 'qida-elaveleri', label: 'Qida əlavələri' },
      { id: 'aksesuarlar', label: 'Aksesuarlar' },
      { id: 'alerler', label: 'Alətlər' },
      { id: 'market', label: 'Market' },
    ],
  },
  {
    id: 'qidalanma',
    label: 'Qidalanma',
    hint: 'Planlar · reseptlər',
    icon: <Apple className="h-4 w-4" aria-hidden="true" />,
    items: [
      { id: 'bugunki-menu', label: 'Bugünkü menyu' },
      { id: 'qida-planlari', label: 'Qida planları' },
      { id: 'reseptler', label: 'Reseptlər' },
      { id: 'mehsul-zallari', label: 'Məhsullar' },
      { id: 'dietoloqlar', label: 'Dietoloqlar' },
    ],
  },
  {
    id: 'psixologiya',
    label: 'Psixologiya',
    hint: 'Seanslar · məşqlər · jurnal',
    icon: <Brain className="h-4 w-4" aria-hidden="true" />,
    items: [
      { id: 'psixoloqlar', label: 'Psixoloqlar' },
      { id: 'seanslarim', label: 'Seanslarım' },
      { id: 'ehvalim', label: 'Əhvalım' },
      { id: 'gundelik', label: 'Gündəlik' },
      { id: 'mesqler', label: 'Məşqlər və nəfəs' },
      { id: 'meditasiya', label: 'Meditasiya' },
      { id: 'tdb-videolari', label: 'TDB videoları' },
      { id: 'proqramlar', label: 'Proqramlar' },
    ],
  },
  {
    id: 'kitablar',
    label: 'Kitablar',
    hint: 'Kolleksiyalar · xülasələr',
    icon: <BookOpen className="h-4 w-4" aria-hidden="true" />,
    items: [
      { id: 'secilmis-kitablar', label: 'Kitabxana' },
      { id: 'kolleksiyalar', label: 'Kolleksiyalar' },
      { id: 'oxu-daireleri', label: 'Oxu dairələri' },
      { id: 'oxu-mekanlari', label: 'Oxu məkanları' },
    ],
  },
  {
    id: 'abunelik',
    label: 'Abunəlik',
    hint: 'Telebə · Pro · Plus',
    icon: <Crown className="h-4 w-4" aria-hidden="true" />,
    items: [{ id: 'abunelik', label: 'Abunəlik' }],
  },
]

export function groupOfView(v: ViewId): string {
  for (const g of NAV_GROUPS) if (g.items.some((i) => i.id === v)) return g.id
  return 'idman'
}

/** Görünüş yetkili bölməsinə aiddirmi? (adi istifadəçiyə yönləndirmək üçün) */
export function isStaffView(v: ViewId): boolean {
  return v === 'oz-isim'
}

// ---------- "Öz İşim" alt-bölmələri — rolə görə (panelin tab-ları ilə eyni) ----------
// Qrup açılanda altında bunlar görünür; klik panelin həmin tabına keçir.
const OZ_PSY_ITEMS: { tab: string; label: string }[] = [
  { tab: 'overview', label: 'İcmal' },
  { tab: 'sessions', label: 'Seanslar' },
  { tab: 'calendar', label: 'Təqvim' },
  { tab: 'clients', label: 'Müştərilər' },
  { tab: 'income', label: 'Gəlir' },
  { tab: 'profile', label: 'Profil' },
  { tab: 'verify', label: 'Doğrulama' },
  { tab: 'notifications', label: 'Bildirişlər' },
  { tab: 'tasks', label: 'Vəzifələrim' },
]
// Dietoloq — psixoloq panelindəki hər şey + anketlər + yemək planları
const OZ_DIET_ITEMS: { tab: string; label: string }[] = [
  { tab: 'overview', label: 'İcmal' },
  { tab: 'sessions', label: 'Seanslar' },
  { tab: 'calendar', label: 'Təqvim' },
  { tab: 'clients', label: 'Müştərilər' },
  { tab: 'income', label: 'Gəlir' },
  { tab: 'plans', label: 'Yemək planları' },
  { tab: 'surveys', label: 'Anketlər' },
  { tab: 'profile', label: 'Profil' },
  { tab: 'verify', label: 'Doğrulama' },
  { tab: 'notifications', label: 'Bildirişlər' },
  { tab: 'tasks', label: 'Vəzifələrim' },
]
// Salon sahibi — salon + ekipman + antrenor + market (bölmə 4 + 5)
const OZ_SALON_ITEMS: { tab: string; label: string }[] = [
  { tab: 'salon', label: 'Salonum' },
  { tab: 'equipment', label: 'Ekipmanlar' },
  { tab: 'trainers', label: 'Antrenorlar' },
  { tab: 'products', label: 'Məhsullarım' },
  { tab: 'orders', label: 'Sifarişlər' },
  { tab: 'stats', label: 'Satış hesabatı' },
  { tab: 'notifications', label: 'Bildirişlər' },
  { tab: 'tasks', label: 'Vəzifələrim' },
]
// Satıcı — market (bölmə 5)
const OZ_SATICI_ITEMS: { tab: string; label: string }[] = [
  { tab: 'products', label: 'Məhsullarım' },
  { tab: 'orders', label: 'Sifarişlər' },
  { tab: 'stats', label: 'Satış hesabatı' },
  { tab: 'notifications', label: 'Bildirişlər' },
  { tab: 'tasks', label: 'Vəzifələrim' },
]
// Yarım admin — kitabxana + kulub onayları (bölmə 6 + 7)
const OZ_LIB_ITEMS: { tab: string; label: string }[] = [
  { tab: 'library', label: 'Kitabxana' },
  { tab: 'clubs', label: 'Kulub onayları' },
  { tab: 'notifications', label: 'Bildirişlər' },
  { tab: 'tasks', label: 'Vəzifələrim' },
]
// Oxu məkanı sahibi (bölmə 8)
const OZ_MEKAN_ITEMS: { tab: string; label: string }[] = [
  { tab: 'places', label: 'Məkanlarım' },
  { tab: 'notifications', label: 'Bildirişlər' },
  { tab: 'tasks', label: 'Vəzifələrim' },
]
// Digər yetkililər (köhnə trainer) — ümumi hissələr
const OZ_STAFF_ITEMS: { tab: string; label: string }[] = [
  { tab: 'notifications', label: 'Bildirişlər' },
  { tab: 'tasks', label: 'Vəzifələrim' },
]
// Kulub təsisçisi (adi istifadəçi, onaylı kulubu var)
const OZ_FOUNDER_ITEMS: { tab: string; label: string }[] = [
  { tab: 'clubs', label: 'Kulublarım' },
]
// Baş admin qrupu açılanda öz panel bölmələrini görür
const OZ_ADMIN_ITEMS: { tab: string; label: string }[] = [
  { tab: 'users', label: 'İstifadəçilər' },
  { tab: 'approvals', label: 'Doğrulamalar' },
  { tab: 'gyms', label: 'Salonlar' },
  { tab: 'places', label: 'Məkanlar' },
  { tab: 'clubs', label: 'Kulublar' },
  { tab: 'tasks', label: 'Vəzifə idarəsi' },
  { tab: 'overview', label: 'Statistika' },
]

/** Rolun "Öz İşim" alt-bölmə siyahısı. */
function ozItemsOfRole(role?: string | null) {
  if (role === 'admin') return OZ_ADMIN_ITEMS
  if (role === 'psychologist') return OZ_PSY_ITEMS
  if (role === 'dietoloq') return OZ_DIET_ITEMS
  if (role === 'salon') return OZ_SALON_ITEMS
  if (role === 'satici') return OZ_SATICI_ITEMS
  if (role === 'librarian') return OZ_LIB_ITEMS
  if (role === 'mekan') return OZ_MEKAN_ITEMS
  if (role === 'user') return OZ_FOUNDER_ITEMS
  return OZ_STAFF_ITEMS
}

/** Bugünkü məşq və su widget-ları (bildirişlər) — kompakt */
function Notifications() {
  const mounted = useMounted()
  const sets = usePreLife((s) => s.sets)
  const water = usePreLife((s) => s.water)
  const addWater = usePreLife((s) => s.addWater)
  const tIdx = mounted ? todayDayIndex() : 0
  const today = WEEK_PLAN[tIdx]
  const total = today.exercises.reduce((a, e) => a + e.sets, 0)
  const done = today.exercises.reduce(
    (a, e, ei) =>
      a +
      Array.from({ length: e.sets }, (_, si) => (sets[`${tIdx}-${ei}-${si}`] ? 1 : 0)).reduce<number>(
        (x, y) => x + y,
        0
      ),
    0
  )
  const pct = total ? Math.round((done / total) * 100) : 0
  const waterPct = Math.min(100, (water / 2000) * 100)

  return (
    <div className="rounded-[var(--r-md)] border border-[var(--line)] bg-[var(--tint)] p-3">
      <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">Bugünkü fəaliyyət</p>
      <div className="mt-2 flex items-center gap-2">
        <CalendarCheck className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
        <p className="min-w-0 flex-1 truncate text-[12px] font-semibold">
          Bugünkü məşq <span className="font-normal text-[var(--muted)]">· {done}/{total} set</span>
        </p>
        <span className="shrink-0 text-[11.5px] font-bold text-[var(--accent-text)]">{pct}%</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--raised)]">
        <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2.5 flex items-center gap-2">
        <Droplets className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
        <p className="min-w-0 flex-1 truncate text-[12px] font-semibold">
          Su <span className="font-normal text-[var(--muted)]">· {(water / 1000).toFixed(1)} / 2.0 L</span>
        </p>
        <button
          onClick={addWater}
          className="shrink-0 rounded-full border border-[var(--line-strong)] px-2.5 py-1 text-[11px] font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
          aria-label="Bir stəkan (250 ml) su əlavə et"
        >
          Su iç
        </button>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--raised)]">
        <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${waterPct}%` }} />
      </div>
    </div>
  )
}

/** İstifadəçi bloku — real istifadəçi + rol + oxunmamış bildiriş + çıxış */
function UserBlock({ onNavigate }: { onNavigate?: () => void }) {
  const authUser = usePreLife((s) => s.authUser)
  const authToken = usePreLife((s) => s.authToken)
  const unread = usePreLife((s) => s.unread)
  const logout = usePreLife((s) => s.logout)
  const setView = usePreLife((s) => s.setView)

  if (!authUser) return null

  const ROLE_LABEL = roleLabel(authUser.role)

  return (
    <div className="flex items-center gap-3 px-5">
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--deep)] text-sm font-bold text-[var(--deep-ink)]"
        aria-hidden="true"
      >
        {authUser.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{authUser.name}</p>
        <span className="inline-block rounded-full bg-[var(--accent)]/15 px-2 py-0.5 text-[10.5px] font-semibold text-[var(--accent-text)]">
          {ROLE_LABEL}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {isStaffRole(authUser.role) && (
          <button
            onClick={() => { setView('oz-isim'); onNavigate?.() }}
            aria-label={`Öz İşim${unread ? ` — ${unread} oxunmamış bildiriş` : ''}`}
            title="Öz İşim paneli"
            className="relative flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--tint)] hover:text-[var(--ink)]"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--alert)] px-1 text-[9.5px] font-extrabold text-white">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
        )}
        <button
          onClick={async () => {
            if (authToken) await fetch('/api/auth/me', { method: 'POST', headers: { Authorization: `Bearer ${authToken}` } }).catch(() => {})
            logout()
            onNavigate?.()
          }}
          aria-label="Çıxış"
          title="Çıxış"
          className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--tint)] hover:text-[var(--alert)]"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/**
 * Sidemenu məzmunu.
 * - Notion üslubunda akkordeon: eyni anda yalnız bir bölmə açıq olur.
 * - "Öz İşim" yalnız giriş etmiş yetkililər görür (psixoloq, dietoloq,
 *   idman mütəxəssisi, kitablar kuratoru və baş admin).
 */
function NavContent({ onNavigate, variant = 'desktop' }: { onNavigate?: () => void; variant?: 'desktop' | 'mobile' }) {
  const { view, setView, setSidebarOpen, dark, setDark } = usePreLife()
  const authUser = usePreLife((s) => s.authUser)
  const authToken = usePreLife((s) => s.authToken)
  const ozTab = usePreLife((s) => s.ozTab)
  const setOzTab = usePreLife((s) => s.setOzTab)
  const activeGroup = groupOfView(view)
  const [manualClosed, setManualClosed] = useState(false)
  const [foundedClubs, setFoundedClubs] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  const openGroup = manualClosed ? null : activeGroup
  // "Öz İşim" yetkili rollarındadır (psixoloq / dietoloq / salon / satıcı /
  // yarım admin / məkan sahibi / admin) — VƏ kulub təsisçisi olan adi istifadəçidə.
  // Rol reyestri src/lib/roles.ts-dədir.
  const isStaff = isStaffRole(authUser?.role)
  useEffect(() => {
    if (!authUser || !authToken || isStaffRole(authUser.role)) return
    fetch('/api/clubs/mine', { headers: { Authorization: `Bearer ${authToken}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setFoundedClubs((d?.founded?.length ?? 0) > 0))
      .catch(() => setFoundedClubs(false))
  }, [authUser, authToken])
  const groups = NAV_GROUPS.filter((g) => !g.staffOnly || (g.staffOnly && (isStaff || foundedClubs)))

  useEffect(() => {
    const el = listRef.current?.querySelector('[aria-current="page"]')
    el?.scrollIntoView({ block: 'nearest' })
  }, [view])

  const go = (v: ViewId) => {
    setView(v)
    setManualClosed(false)
    onNavigate?.()
  }

  // "Öz İşim" alt-bölməsinə keçid — view + panel tabı birlikdə dəyişir
  const goOz = (tab: string) => {
    setOzTab(tab)
    go('oz-isim')
  }

  const onGroupClick = (g: NavGroup) => {
    if (g.id === activeGroup) {
      setManualClosed((c) => !c)
    } else {
      go(g.items[0].id)
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Loqo + yığma */}
      <div className="flex items-center justify-between gap-2 px-5 pb-3 pt-5">
        <button onClick={() => go('plan')} aria-label="PreLife — əsas səhifə" className="min-w-0">
          <Logo size="md" />
        </button>
        {variant === 'desktop' && (
          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Menyunu yığ"
            title="Menyunu yığ"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--tint)] hover:text-[var(--ink)]"
          >
            <PanelLeftClose className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Tək scroll sahəsi */}
      <div className="pl-scroll min-h-0 flex-1 overflow-y-auto pb-4">
        {/* İstifadəçi */}
        {authUser ? <UserBlock onNavigate={onNavigate} /> : (
          <div className="px-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--tint)] px-3 py-1.5 text-[12px] font-semibold text-[var(--muted)]">
              <UserRound className="size-3.5" aria-hidden="true" /> Giriş edilməyib
            </span>
          </div>
        )}

        {/* Bildirişlər */}
        <div className="mt-3 px-5">
          <Notifications />
        </div>

        {/* Bölmələr */}
        <nav className="mt-4 px-3" aria-label="Bölmələr">
          <p className="px-2 pb-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">Bölmələr</p>
          <ul ref={listRef} className="space-y-0.5">
            {groups.map((g) => {
              const isActive = activeGroup === g.id
              const isOpen = openGroup === g.id
              return (
                <li key={g.id}>
                  <button
                    onClick={() => onGroupClick(g)}
                    aria-expanded={isOpen}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left transition-colors',
                      isActive && !isOpen ? 'bg-[var(--accent)]/12' : 'hover:bg-[var(--tint)]'
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors',
                        `pl-tone-${g.id}`
                      )}
                      data-on={isActive ? 'true' : undefined}
                      aria-hidden="true"
                    >
                      {g.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold leading-tight">{g.label}</span>
                      <span className="block truncate text-[12px] text-[var(--muted)]">
                        {g.id === 'oz-isim'
                          ? `${roleLabel(authUser?.role)} paneli`
                          : g.hint}
                      </span>
                    </span>
                    <ChevronDown
                      className={cn('h-4 w-4 shrink-0 text-[var(--muted)] transition-transform', isOpen && 'rotate-180')}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <ul className="mb-1 ml-[22px] mt-0.5 space-y-0.5 border-l border-[var(--line)] pl-3">
                      {/* "Öz İşim" qrupu — alt-bölmələr rolə görə (panel tabları) */}
                      {g.id === 'oz-isim'
                        ? ozItemsOfRole(authUser?.role).map((it) => {
                            const ozActive = view === 'oz-isim' && ozTab === it.tab
                            return (
                              <li key={it.tab}>
                                <button
                                  onClick={() => goOz(it.tab)}
                                  aria-current={ozActive ? 'page' : undefined}
                                  className={cn(
                                    'w-full rounded-[10px] px-3 py-2 text-left text-[13px] font-medium transition-colors',
                                    ozActive
                                      ? 'bg-[var(--accent)]/14 font-semibold text-[var(--accent-text)]'
                                      : 'text-[var(--muted)] hover:bg-[var(--tint)] hover:text-[var(--ink)]'
                                  )}
                                >
                                  {it.label}
                                </button>
                              </li>
                            )
                          })
                        : g.items.map((it) => (
                          <li key={it.id}>
                            <button
                              onClick={() => go(it.id)}
                              aria-current={view === it.id ? 'page' : undefined}
                              className={cn(
                                'w-full rounded-[10px] px-3 py-2 text-left text-[13px] font-medium transition-colors',
                                view === it.id
                                  ? 'bg-[var(--accent)]/14 font-semibold text-[var(--accent-text)]'
                                  : 'text-[var(--muted)] hover:bg-[var(--tint)] hover:text-[var(--ink)]'
                              )}
                            >
                              {it.label}
                            </button>
                          </li>
                        ))}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>
      </div>

      {/* Alt alətlər */}
      <div className="border-t border-[var(--line)] px-3 py-2.5">
        <div className="flex gap-1.5">
          <button
            onClick={() => setDark(!dark)}
            className="flex h-9 flex-1 items-center justify-center gap-2 rounded-[12px] px-2 text-[12px] font-semibold transition-colors hover:bg-[var(--tint)]"
            aria-pressed={dark}
            aria-label={dark ? 'Açıq rejimə keç' : 'Tünd rejimə keç'}
          >
            {dark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            {dark ? 'Açıq rejim' : 'Tünd rejim'}
          </button>
          <button
            onClick={() => go('ayarlar')}
            className={cn(
              'flex h-9 flex-1 items-center justify-center gap-2 rounded-[12px] px-2 text-[12px] font-semibold transition-colors hover:bg-[var(--tint)]',
              view === 'ayarlar' && 'bg-[var(--accent)]/12'
            )}
            aria-current={view === 'ayarlar' ? 'page' : undefined}
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            Ayarlar
          </button>
        </div>
      </div>
    </div>
  )
}

/** Desktop sidemenu */
export function Sidebar() {
  const open = usePreLife((s) => s.sidebarOpen)
  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-screen shrink-0 overflow-hidden transition-[width,padding] duration-300 ease-[var(--ease)] lg:block',
        open ? 'w-[300px] p-4' : 'w-0 p-0'
      )}
    >
      <div
        className={cn(
          'h-full w-[284px] overflow-hidden rounded-[var(--r-xl)] border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-1)] transition-[opacity,transform] duration-300 ease-[var(--ease)]',
          open ? 'opacity-100' : 'pointer-events-none -translate-x-4 opacity-0'
        )}
      >
        <NavContent />
      </div>
    </aside>
  )
}

/** Menyu yığılıykən açma düyməsi */
export function SidebarExpandRow() {
  const setOpen = usePreLife((s) => s.setSidebarOpen)
  return (
    <div className="mb-3 hidden items-center lg:flex">
      <button
        onClick={() => setOpen(true)}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] shadow-[var(--shadow-1)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
        aria-label="Menyunu aç"
        title="Menyunu aç"
      >
        <PanelLeftOpen className="h-[18px] w-[18px]" aria-hidden="true" />
      </button>
    </div>
  )
}

/** Mobil üst panel + açılır menyu */
export function MobileTopBar() {
  const [open, setOpen] = useState(false)
  const { setView } = usePreLife()
  const authUser = usePreLife((s) => s.authUser)
  const unread = usePreLife((s) => s.unread)
  const setViewFn = usePreLife((s) => s.setView)

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-[var(--line)] bg-[var(--surface)]/95 px-4 backdrop-blur lg:hidden">
      <button onClick={() => setView('plan')} aria-label="PreLife — əsas səhifə">
        <Logo size="sm" />
      </button>
      <div className="flex items-center gap-2">
        {authUser && isStaffRole(authUser.role) && (
          <button
            onClick={() => setViewFn('oz-isim')}
            aria-label={`Öz İşim${unread ? ` — ${unread} oxunmamış` : ''}`}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)]"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--alert)] px-1 text-[9.5px] font-extrabold text-white">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
        )}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="rounded-full border-[var(--line-strong)]" aria-label="Menyunu aç">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[300px] p-0" aria-describedby={undefined}>
            <SheetTitle className="sr-only">Menyu</SheetTitle>
            <div className="h-full">
              <NavContent variant="mobile" onNavigate={() => setOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
