'use client'

import { useEffect, useRef, useState } from 'react'
import { Logo } from './logo'
import { usePreLife, type ViewId } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { useMounted } from '@/hooks/use-mounted'
import {
  Dumbbell, Apple, Brain, BookOpen, Crown, Moon, Settings, Menu,
  Droplets, CalendarCheck, Sun, PanelLeftClose, PanelLeftOpen,
  UserRound, BriefcaseBusiness, Bell, LogOut,
  ClipboardList, TrendingUp, Pill, Watch, Building2,
  UtensilsCrossed, ChefHat, ShoppingBasket, Salad,
  Smile, NotebookPen, Wind, Flower2, MonitorPlay, Layers,
  Library, Users, MapPin,
} from 'lucide-react'
import { WEEK_PLAN, todayDayIndex } from '@/lib/data'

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
    hint: 'Psixoloq paneli',
    icon: <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />,
    items: [{ id: 'oz-isim', label: 'Panelim' }],
    staffOnly: true,
  },
  {
    id: 'idman',
    label: 'İdman',
    hint: 'Plan · zallar · kataloq',
    icon: <Dumbbell className="h-4 w-4" aria-hidden="true" />,
    items: [
      { id: 'plan', label: 'Plan' },
      { id: 'inkisaf', label: 'İnkişaf' },
      { id: 'qida-elaveleri', label: 'Qida əlavələri' },
      { id: 'aksesuarlar', label: 'Aksesuarlar' },
      { id: 'zallar', label: 'Zallar' },
      { id: 'alerler', label: 'Alətlər' },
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
      { id: 'secilmis-kitablar', label: 'Seçilmiş kitablar' },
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

// ---------- DÜZ MENYU (kateqoriya/akkordeon YOX — hər bölmə birbaşa siyahıda) ----------

/** Hər görünüşün öz ikonu */
const NAV_ICONS: Record<string, React.ReactNode> = {
  'oz-isim': <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />,
  plan: <ClipboardList className="h-4 w-4" aria-hidden="true" />,
  inkisaf: <TrendingUp className="h-4 w-4" aria-hidden="true" />,
  'qida-elaveleri': <Pill className="h-4 w-4" aria-hidden="true" />,
  aksesuarlar: <Watch className="h-4 w-4" aria-hidden="true" />,
  zallar: <Building2 className="h-4 w-4" aria-hidden="true" />,
  alerler: <Dumbbell className="h-4 w-4" aria-hidden="true" />,
  'bugunki-menu': <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />,
  'qida-planlari': <Apple className="h-4 w-4" aria-hidden="true" />,
  reseptler: <ChefHat className="h-4 w-4" aria-hidden="true" />,
  'mehsul-zallari': <ShoppingBasket className="h-4 w-4" aria-hidden="true" />,
  dietoloqlar: <Salad className="h-4 w-4" aria-hidden="true" />,
  psixoloqlar: <Brain className="h-4 w-4" aria-hidden="true" />,
  seanslarim: <CalendarCheck className="h-4 w-4" aria-hidden="true" />,
  ehvalim: <Smile className="h-4 w-4" aria-hidden="true" />,
  gundelik: <NotebookPen className="h-4 w-4" aria-hidden="true" />,
  mesqler: <Wind className="h-4 w-4" aria-hidden="true" />,
  meditasiya: <Flower2 className="h-4 w-4" aria-hidden="true" />,
  'tdb-videolari': <MonitorPlay className="h-4 w-4" aria-hidden="true" />,
  proqramlar: <Layers className="h-4 w-4" aria-hidden="true" />,
  'secilmis-kitablar': <BookOpen className="h-4 w-4" aria-hidden="true" />,
  kolleksiyalar: <Library className="h-4 w-4" aria-hidden="true" />,
  'oxu-daireleri': <Users className="h-4 w-4" aria-hidden="true" />,
  'oxu-mekanlari': <MapPin className="h-4 w-4" aria-hidden="true" />,
  abunelik: <Crown className="h-4 w-4" aria-hidden="true" />,
}

export interface NavItem {
  id: ViewId
  label: string
  /** aid olduğu bölmənin id-si — yalnız ton rəngi üçün (pl-tone-*) */
  group: string
  icon: React.ReactNode
  staffOnly?: boolean
}

/** Bütün bölmələr DÜZ siyahı şəklində (NAV_GROUPS sırasını qoruyur) */
export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) =>
  g.items.map((it) => ({
    id: it.id,
    // Tək elementli bölmələrdə adıqlıq olmasın deyə bölmə adını işlət
    label: g.items.length === 1 ? g.label : it.label,
    group: g.id,
    icon: NAV_ICONS[it.id] ?? g.icon,
    staffOnly: g.staffOnly,
  }))
)

/** Görünüş yetkili bölməsinə aiddirmi? (adi istifadəçiyə yönləndirmək üçün) */
export function isStaffView(v: ViewId): boolean {
  return v === 'oz-isim'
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

  const ROLE_LABEL = authUser.role === 'admin' ? 'Baş admin' : authUser.role === 'psychologist' ? 'Psixoloq' : 'İstifadəçi'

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
        {(authUser.role === 'psychologist' || authUser.role === 'admin') && (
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
 * - DÜZ MENYU: bütün bölmələr birbaşa siyahıda — kateqoriya/akkordeon YOX.
 * - "Öz İşim" yalnız giriş etmiş psixoloq/admin roluna görünür.
 */
function NavContent({ onNavigate, variant = 'desktop' }: { onNavigate?: () => void; variant?: 'desktop' | 'mobile' }) {
  const { view, setView, setSidebarOpen, dark, setDark } = usePreLife()
  const authUser = usePreLife((s) => s.authUser)
  const listRef = useRef<HTMLUListElement>(null)
  // "Öz İşim" yalnız psixoloq/admin rolundadır
  const isStaff = authUser?.role === 'psychologist' || authUser?.role === 'admin'
  const items = NAV_ITEMS.filter((it) => !it.staffOnly || isStaff)

  useEffect(() => {
    const el = listRef.current?.querySelector('[aria-current="page"]')
    el?.scrollIntoView({ block: 'nearest' })
  }, [view])

  const go = (v: ViewId) => {
    setView(v)
    onNavigate?.()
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

        {/* Düz menyu — bütün bölmələr birbaşa */}
        <nav className="mt-4 px-3" aria-label="Menyu">
          <p className="px-2 pb-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">Menyu</p>
          <ul ref={listRef} className="space-y-0.5">
            {items.map((it) => {
              const isActive = view === it.id
              return (
                <li key={it.id}>
                  <button
                    onClick={() => go(it.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-[12px] px-2.5 py-2 text-left transition-colors',
                      isActive ? 'bg-[var(--accent)]/14' : 'hover:bg-[var(--tint)]'
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors',
                        `pl-tone-${it.group}`
                      )}
                      data-on={isActive ? 'true' : undefined}
                      aria-hidden="true"
                    >
                      {it.icon}
                    </span>
                    <span
                      className={cn(
                        'min-w-0 flex-1 truncate text-[13.5px] leading-tight',
                        isActive
                          ? 'font-semibold text-[var(--accent-text)]'
                          : 'font-medium text-[var(--ink)]'
                      )}
                    >
                      {it.label}
                    </span>
                  </button>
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
        {authUser && (authUser.role === 'psychologist' || authUser.role === 'admin') && (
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
