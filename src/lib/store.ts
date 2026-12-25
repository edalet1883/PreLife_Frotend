'use client'

import { create } from 'zustand'

export type ViewId =
  | 'plan'
  | 'inkisaf'
  | 'qida-elaveleri'
  | 'aksesuarlar'
  | 'zallar'
  | 'alerler'
  | 'market'
  | 'bugunki-menu'
  | 'qida-planlari'
  | 'reseptler'
  | 'mehsul-zallari'
  | 'dietoloqlar'
  | 'psixoloqlar'
  | 'seanslarim'
  | 'ehvalim'
  | 'gundelik'
  | 'mesqler'
  | 'meditasiya'
  | 'tdb-videolari'
  | 'proqramlar'
  | 'secilmis-kitablar'
  | 'kolleksiyalar'
  | 'oxu-daireleri'
  | 'oxu-mekanlari'
  | 'abunelik'
  | 'ayarlar'
  | 'oz-isim'

/** Tarix açarı — yyyy-mm-dd (yerli vaxt) */
export function dateKey(d: number = Date.now()): string {
  const dt = new Date(d)
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
}

/** Unikal id (crypto varsa ondan, yoxsa vaxt+random) */
export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}

// ---------- Psixologiya: əhval, jurnal, seanslar ----------

/** Bir günün əhval qeydi (0 = seçilməyib) */
export interface MoodDay {
  mood: number
  energy: number
  sleep: number
  note?: string
}

/** Gündəlik jurnal qeydi */
export interface JournalEntry {
  id: string
  date: string
  title: string
  text: string
  mood: number
  createdAt: number
}

/** Psixoloq seansı */
export interface SessionEntry {
  id: string
  psixologId: string
  psixolog: string
  role: string
  date: string
  time: string
  topic: string
  price: number
  status: 'upcoming' | 'cancelled' | 'done'
  /** Seans öncəsi şəxsi qeyd (nə danışmaq istəyirsən) */
  note?: string
}

// ---------- Auth: yeni User-əsaslı sistem (rol: user|psychologist|admin) ----------

/** Giriş etmiş istifadəçi (token ilə birlikdə saxlanılır) */
export interface AuthUser {
  id: string
  name: string
  email: string
  role: 'user' | 'psychologist' | 'dietoloq' | 'salon' | 'satici' | 'mekan' | 'librarian' | 'trainer' | 'admin'
  emailVerified: boolean
  /** Telefon (istəyə görə) */
  phone?: string | null
  /** Cinsiyyət — oxu dairələrinin gender qaydası üçün ("kisi" | "qadin" | null) */
  gender?: string | null
  /** Psixoloq doğrulaması (rol psychologist olduqda lazımdır) */
  psyVerified?: boolean
  /** Dietoloq doğrulaması (rol dietoloq olduqda lazımdır) */
  dietVerified?: boolean
  /** Oxunmamış bildiriş sayı */
  unread?: number
}

interface PreLifeState {
  // Görünüş
  view: ViewId
  setView: (v: ViewId) => void
  // "Öz İşim" panelinin aktiv alt-bölməsi (sessions/calendar/clients/...) —
  // sidebar menyu ilə panelin tab-larını sinxron saxlayır
  ozTab: string
  setOzTab: (t: string) => void
  // Giriş (auth) — token + istifadəçi; sayt bölümləri yalnız girişdən sonra
  authUser: AuthUser | null
  authToken: string | null
  authReady: boolean // ilk /api/auth/me yoxlaması bitibmi (giriş ekranını göstərmək üçün)
  setAuth: (u: AuthUser | null, token: string | null) => void
  logout: () => void
  // Oxunmamış bildiriş sayı (header/sidebarda işarə)
  unread: number
  setUnread: (n: number) => void
  // Notion üslubunda sidemenu (desktop) — yığılı / açıq
  sidebarOpen: boolean
  setSidebarOpen: (v: boolean) => void
  // Həftə günü (İdman planı)
  dayIdx: number
  setDayIdx: (i: number) => void
  // İşarələnmiş setlər: { "0-2-1": true } (gün-hərəkət-set) — yadda saxlanmır, statik demo
  sets: Record<string, boolean>
  toggleSet: (day: number, ex: number, set: number) => void
  resetDay: (day: number) => void
  // Su izləyici (ml)
  water: number
  addWater: () => void
  // Yeyilən yeməklər
  eaten: Record<string, boolean>
  toggleMeal: (i: number) => void
  // Əhval tarixçəsi: { "2026-12-01": { mood, energy, sleep, note } }
  moodLog: Record<string, MoodDay>
  setMoodDay: (date: string, v: Partial<MoodDay>) => void
  // Gündəlik jurnal
  journal: JournalEntry[]
  addJournal: (e: JournalEntry) => void
  updateJournal: (id: string, patch: Partial<JournalEntry>) => void
  deleteJournal: (id: string) => void
  // Seanslarım
  sessions: SessionEntry[]
  addSession: (s: SessionEntry) => void
  cancelSession: (id: string) => void
  updateSession: (id: string, patch: Partial<SessionEntry>) => void
  // Zehin məşqləri: { məşq-id: tamamlanma sayı }
  exStats: Record<string, number>
  incExercise: (id: string) => void
  // Gündəlik qeyd (bugünkü menyu)
  dailyNote: string
  setDailyNote: (s: string) => void
  // Çəki hədəfi (kq) — İnkişaf statistikasında yaşıl/qırmızı istiqamət üçün
  weightGoal: number | null
  setWeightGoal: (v: number | null) => void
  // Səbətlər (hər mağaza üçün)
  carts: Record<string, number>
  addToCart: (shop: string) => void
  // Nəfəs sessiyaları sayı
  breathSessions: number
  addBreathSession: () => void
  // Ayarlar
  dark: boolean
  setDark: (v: boolean) => void
  noAnim: boolean
  setNoAnim: (v: boolean) => void
  // AI panel
  aiOpen: boolean
  setAiOpen: (v: boolean) => void
}

const LS_KEY = 'prelife-state-v1'

/** Yalnız UI seçimləri, şəxsi qeydlər və GİRİŞ sessiyası yadda saxlanılır */
interface PersistShape {
  dark?: boolean
  noAnim?: boolean
  sidebarOpen?: boolean
  moodLog?: Record<string, MoodDay>
  journal?: JournalEntry[]
  sessions?: SessionEntry[]
  exStats?: Record<string, number>
  breathSessions?: number
  weightGoal?: number | null
  authUser?: AuthUser | null
  authToken?: string | null
}

function loadLS(): PersistShape {
  if (typeof window === 'undefined') return {}
  try {
    return JSON.parse(window.localStorage.getItem(LS_KEY) || '{}') as PersistShape
  } catch {
    return {}
  }
}

function saveLS(s: PreLifeState) {
  if (typeof window === 'undefined') return
  const data: PersistShape = {
    dark: s.dark,
    noAnim: s.noAnim,
    sidebarOpen: s.sidebarOpen,
    moodLog: s.moodLog,
    journal: s.journal,
    sessions: s.sessions,
    exStats: s.exStats,
    breathSessions: s.breathSessions,
    weightGoal: s.weightGoal,
    authUser: s.authUser,
    authToken: s.authToken,
  }
  window.localStorage.setItem(LS_KEY, JSON.stringify(data))
}

export const usePreLife = create<PreLifeState>((set, get) => ({
  view: 'plan',
  authUser: null,
  authToken: null,
  authReady: false,
  setAuth: (u, token) => {
    set({ authUser: u, authToken: token, unread: u?.unread ?? 0 })
    saveLS(get())
  },
  logout: () => {
    set({ authUser: null, authToken: null, unread: 0 })
    saveLS(get())
  },
  unread: 0,
  setUnread: (unread) => set({ unread }),
  setView: (view) => {
    set({ view })
    window.scrollTo({ top: 0 })
  },
  ozTab: 'sessions',
  setOzTab: (ozTab) => set({ ozTab }),
  sidebarOpen: true,
  setSidebarOpen: (sidebarOpen) => {
    set({ sidebarOpen })
    saveLS(get())
  },
  dayIdx: 0,
  setDayIdx: (dayIdx) => set({ dayIdx }),
  sets: {},
  toggleSet: (day, ex, s) => {
    const key = `${day}-${ex}-${s}`
    set({ sets: { ...get().sets, [key]: !get().sets[key] } })
  },
  resetDay: (day) => {
    const sets = { ...get().sets }
    Object.keys(sets).forEach((k) => {
      if (k.startsWith(`${day}-`)) delete sets[k]
    })
    set({ sets })
  },
  water: 0,
  addWater: () => set({ water: Math.min(2500, get().water + 250) }),
  eaten: {},
  toggleMeal: (i) => set({ eaten: { ...get().eaten, [String(i)]: !get().eaten[String(i)] } }),
  moodLog: {},
  setMoodDay: (date, v) => {
    const day = get().moodLog[date] ?? { mood: 0, energy: 0, sleep: 0 }
    const merged: MoodDay = { ...day, ...v }
    set({ moodLog: { ...get().moodLog, [date]: merged } })
    saveLS(get())
  },
  journal: [],
  addJournal: (e) => {
    set({ journal: [e, ...get().journal] })
    saveLS(get())
  },
  updateJournal: (id, patch) => {
    set({ journal: get().journal.map((j) => (j.id === id ? { ...j, ...patch } : j)) })
    saveLS(get())
  },
  deleteJournal: (id) => {
    set({ journal: get().journal.filter((j) => j.id !== id) })
    saveLS(get())
  },
  sessions: [],
  addSession: (s) => {
    set({ sessions: [s, ...get().sessions] })
    saveLS(get())
  },
  cancelSession: (id) => {
    set({ sessions: get().sessions.map((s) => (s.id === id ? { ...s, status: 'cancelled' } : s)) })
    saveLS(get())
  },
  updateSession: (id, patch) => {
    set({ sessions: get().sessions.map((s) => (s.id === id ? { ...s, ...patch } : s)) })
    saveLS(get())
  },
  exStats: {},
  incExercise: (id) => {
    const exStats = { ...get().exStats, [id]: (get().exStats[id] || 0) + 1 }
    set({ exStats })
    saveLS(get())
  },
  dailyNote: '',
  setDailyNote: (dailyNote) => set({ dailyNote }),
  weightGoal: null,
  setWeightGoal: (weightGoal) => {
    set({ weightGoal })
    saveLS(get())
  },
  carts: {},
  addToCart: (shop) => set({ carts: { ...get().carts, [shop]: (get().carts[shop] || 0) + 1 } }),
  breathSessions: 0,
  addBreathSession: () => {
    set({ breathSessions: get().breathSessions + 1 })
    saveLS(get())
  },
  dark: false,
  setDark: (dark) => {
    set({ dark })
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', dark)
    }
    saveLS(get())
  },
  noAnim: false,
  setNoAnim: (noAnim) => {
    set({ noAnim })
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('pl-no-anim', noAnim)
    }
    saveLS(get())
  },
  aiOpen: false,
  setAiOpen: (aiOpen) => set({ aiOpen }),
}))

/** Səhifə yüklənəndə UI seçimlərini və GİRİŞ sessiyasını bərpa et */
export function hydrateStore() {
  if (typeof window === 'undefined') return
  const d = loadLS()
  usePreLife.setState({
    dark: d.dark ?? false,
    noAnim: d.noAnim ?? false,
    sidebarOpen: d.sidebarOpen ?? true,
    dayIdx: Math.min(6, Math.max(0, new Date().getDay() === 0 ? 6 : new Date().getDay() - 1)),
    moodLog: d.moodLog ?? {},
    journal: d.journal ?? [],
    sessions: d.sessions ?? [],
    exStats: d.exStats ?? {},
    breathSessions: d.breathSessions ?? 0,
    weightGoal: d.weightGoal ?? null,
    authUser: d.authUser ?? null,
    authToken: d.authToken ?? null,
    authReady: false,
  })
  document.documentElement.classList.toggle('dark', d.dark ?? false)
  document.documentElement.classList.toggle('pl-no-anim', d.noAnim ?? false)
}
