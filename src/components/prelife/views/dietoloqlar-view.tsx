'use client'

// Dietoloqlar — istifadəçi tərəfi (YENİ sistem — psixoloqlar bölməsi kimi).
//   • Canlı kataloq /api/dietitians-dən: YALNIZ admin onaylı (verified) profillər.
//   • Filtrlər: axtarış, UZMANLIK (kilo verme / kilo alma / sporcu / çocuk beslenmesi),
//     format (online/yüz üzə), dil, qiymət.
//   • Bron: gün seç → boş saatlar → mövzu → POST /api/diet-bookings (giriş tələb edir).
//   • Danışan anketi (boy, kilo, yaş, hədəf, alerji, xəstəliklər) — /api/my/surveys.
//     Anketi və yemək planını YALNIZ danışanın özü və ÖZ dietoloqu görür.
//   • Yemək planım — dietoloqun yazdığı gün və öyün bazında plan (/api/my/meal-plan).

import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Apple, BadgeCheck, CalendarCheck, ClipboardList, Clock, Filter, Globe, Loader2,
  Lock, MapPin, Ruler, Salad, Search, UserRound, Video, X,
} from 'lucide-react'
import { ViewHeader, SectionHead, TipNote } from '@/components/prelife/view-shell'
import { InitialsAvatar } from '@/components/prelife/initials-avatar'
import { usePreLife } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import { EXPERTISE_LABEL, EXPERTISE_OPTIONS, GOAL_LABEL, SURVEY_GOALS } from '@/lib/diet'

// ---------- API növləri ----------

interface DietCardData {
  id: string
  userId: string
  name: string
  photo: string
  title: string
  about: string
  education: string
  certificates: string
  expertise: string[]
  sessionFormat: string
  address: string
  languages: string[]
  price: number
  firstPrice: number
  durationMin: number
  instagram: string | null
  whatsapp: string | null
  linkedin: string | null
  youtube: string | null
  web: string | null
}

interface Slot { time: string; free: boolean }

interface SurveyData {
  heightCm: number
  weightKg: number
  age: number
  goal: string
  allergies: string
  diseases: string
  updatedAt: string
}

interface MealEntry { meal: string; text: string; kcal?: number }
interface PlanData {
  id: string
  date: string
  dietitianName: string
  meals: MealEntry[]
  note: string
}

const WD = ['B.e.', 'Ç.a.', 'Çər', 'C.a.', 'Cüm', 'Şən', 'Baz']
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avq', 'sen', 'okt', 'noy', 'dek']
const TOPICS = ['İlk görüş', 'Kilo vermə', 'Kilo alma', 'Sporcu beslenmesi', 'Çocuk beslenmesi', 'Sağlam qidalanma']

function dateKeyOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function nextDays(n: number): { key: string; wd: string; day: string }[] {
  const out: { key: string; wd: string; day: string }[] = []
  const now = new Date()
  for (let i = 1; i <= n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
    out.push({ key: dateKeyOf(d), wd: WD[(d.getDay() + 6) % 7], day: `${d.getDate()} ${MONTHS[d.getMonth()]}` })
  }
  return out
}

const SF_LABEL: Record<string, string> = { online: 'Online', inperson: 'Yüz üzə', both: 'Online + yüz üzə' }

// ---------- Bədən təhlili (köhnə məzmun — saxlanılır) ----------

type Sex = 'kişi' | 'qadın'

/** Deurenberg bədən yağı formulu — BMI, yaş və cins əsaslı */
function calcFat(sex: Sex, bmi: number, age: number): number {
  const s = sex === 'kişi' ? 1 : 0
  return 1.2 * bmi + 0.23 * age - 10.8 * s - 5.4
}

function fatCategory(sex: Sex, fat: number): string {
  if (sex === 'kişi') {
    if (fat < 13) return 'İdmançı'
    if (fat < 18) return 'Fəal'
    if (fat < 25) return 'Orta'
    return 'Yüksək'
  }
  if (fat < 20) return 'İdmançı'
  if (fat < 25) return 'Fəal'
  if (fat < 32) return 'Orta'
  return 'Yüksək'
}

function bmiCategory(bmi: number): string {
  if (bmi < 18.5) return 'Çəki azlığı'
  if (bmi < 25) return 'Normal'
  if (bmi < 30) return 'Artıq çəki'
  return 'Piylənmə'
}

/** Bel / boy nisbəti — ürək-metabolik risk göstəricisi */
function whtrCategory(v: number): string {
  if (v < 0.4) return 'Çox aşağı'
  if (v < 0.53) return 'Sağlam'
  if (v < 0.58) return 'Artan risk'
  return 'Yüksək risk'
}

/** Bel / çanaq nisbəti (qadınlar) — < 0.80 sağlam diapazon */
function whrCategory(v: number): string {
  if (v < 0.8) return 'Sağlam'
  if (v < 0.85) return 'Orta'
  return 'Yüksək risk'
}

const FAT_TABLE_M: [string, string][] = [
  ['6–13%', 'İdmançı'],
  ['14–17%', 'Fəal'],
  ['18–24%', 'Orta'],
  ['25%+', 'Yüksək'],
]

const PROTEIN_TABLE: [string, string][] = [
  ['0.8 q/kq', 'Saxlama — hərəkətsiz həyat tərzi'],
  ['1.2–1.6 q/kq', 'Aktiv idman — həftədə 3–5 məşq'],
  ['1.8–2.2 q/kq', 'Bol proteinli — güc, kütlə, arıqlama'],
]

/** Ölçü təlimatı — məlumat kartları */
const MEASURE_GUIDE: { part: string; how: string; why: string }[] = [
  {
    part: 'Bel çevrəsi',
    how: 'Göbəyin bir az üstündə, bellin ən dar yerindən — nəfəs verib, lenti bədənə yumşaq toxunduraraq. Lent paralel olsun, öndə-arkada eyni hündürlükdə.',
    why: 'Qarın (viseral) yağının ən sadə göstəricisidir — ürək-metabolik riski birbaşa əks etdirir. Hər ay eyni vaxtda ölç.',
  },
  {
    part: 'Çanaq çevrəsi',
    how: 'Kalça sümüklərinin ən enli yerindən — ayaqlar birlikdə, bədən ağırlığı iki ayaqda, lenti sıxmadan (yalnız qadınlar).',
    why: 'Bel/çanaq nisbəti üçün lazımdır — 0.80-dən aşağı sağlam diapazon sayılır.',
  },
  {
    part: 'Çiyin çevrəsi',
    how: 'İki deltoid əzələsinin ən enli nöqtəsindən — qollar yanlarda sərbəst, döş büstü düz, lenti arxada bir köməkçi saxlayır.',
    why: 'V-forma nisbətinin (çiyin/bel) əsasıdır — ideal ~1.6. Kütlə dövründə irəliləyişi ən yaxşı əks etdirən ölçüdür.',
  },
]

function Field({
  label, value, onChange, note,
}: { label: string; value: string; onChange: (v: string) => void; note?: string }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13.5px] font-semibold text-[var(--muted)]">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-[15px] outline-none transition-colors focus:border-[var(--accent)]"
      />
      {note && <span className="text-[12.5px] text-[var(--muted)]">{note}</span>}
    </label>
  )
}

// ---------- Danışan anketi ----------

function SurveyCard() {
  const { toast } = useToast()
  const authToken = usePreLife((s) => s.authToken)
  const authUser = usePreLife((s) => s.authUser)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [age, setAge] = useState('')
  const [goal, setGoal] = useState('kilo-verme')
  const [allergies, setAllergies] = useState('')
  const [diseases, setDiseases] = useState('')
  const [savedAt, setSavedAt] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!authToken) { setLoading(false); return }
    setLoading(true)
    try {
      const r = await fetch('/api/my/surveys', { headers: { Authorization: `Bearer ${authToken}` }, cache: 'no-store' })
      const j = await r.json()
      if (r.ok && j.survey) {
        setHeight(String(j.survey.heightCm))
        setWeight(String(j.survey.weightKg))
        setAge(String(j.survey.age))
        setGoal(j.survey.goal)
        setAllergies(j.survey.allergies || '')
        setDiseases(j.survey.diseases || '')
        setSavedAt(j.survey.updatedAt)
      }
    } finally {
      setLoading(false)
    }
  }, [authToken])

  useEffect(() => { load() }, [load])

  const save = async () => {
    const body = {
      heightCm: Number(height), weightKg: Number(weight), age: Number(age),
      goal, allergies, diseases,
    }
    setSaving(true)
    try {
      const r = await fetch('/api/my/surveys', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify(body),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Yadda saxlanmadı')
      toast({ title: 'Anket yadda saxlanıldı', description: 'Öz dietoloğun görüşəndə görəcək.' })
      await load()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    } finally {
      setSaving(false)
    }
  }

  if (!authUser || !authToken) {
    return (
      <div className="pl-card mx-auto max-w-[560px] p-6 text-center">
        <Lock className="mx-auto size-7 text-[var(--muted)]" aria-hidden="true" />
        <p className="mt-3 text-[15px] font-bold">Anket üçün giriş edin</p>
        <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">
          Boy, kilo, yaş, hədəf, alerji və xəstəliklər — anketini yalnız SƏN və öz dietoloğun görür.
        </p>
      </div>
    )
  }

  const inputCls = 'w-full rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none transition-colors focus:border-[var(--accent)]'
  const labelCls = 'block text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]'

  return (
    <div className="pl-card p-5">
      <div className="flex items-center gap-2">
        <ClipboardList className="size-4 text-[var(--accent-text)]" aria-hidden="true" />
        <p className="text-[15px] font-bold text-[var(--ink)]">Danışan anketi</p>
        {savedAt && <span className="tag border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]">Doldurulub</span>}
      </div>
      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--muted)]">
        Dietoloqunun sənə dəqiq plan qura bilməsi üçün bu anketi doldur. Anketi yalnız sən və
        görüş aldığın öz dietoloqun görür — heç kim başqası, hətta baş admin belə baxa bilməz.
      </p>

      {loading ? (
        <p className="mt-4 text-center text-[14px] text-[var(--muted)]">Yüklənir...</p>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div>
              <p className={labelCls}>Boy (sm)</p>
              <input type="number" inputMode="numeric" value={height} onChange={(e) => setHeight(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="175" />
            </div>
            <div>
              <p className={labelCls}>Kilo (kq)</p>
              <input type="number" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="76" />
            </div>
            <div>
              <p className={labelCls}>Yaş</p>
              <input type="number" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="30" />
            </div>
          </div>

          <p className={cn(labelCls, 'mt-4')}>Hədəf</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {SURVEY_GOALS.map((g) => (
              <button key={g.key} type="button" className="filter" data-active={goal === g.key} onClick={() => setGoal(g.key)}>
                {g.label}
              </button>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <p className={labelCls}>Alerjilər (qida)</p>
              <input value={allergies} onChange={(e) => setAllergies(e.target.value)} maxLength={500} className={cn(inputCls, 'mt-1.5')} placeholder="Fındıq, laktoza, qluten..." />
            </div>
            <div>
              <p className={labelCls}>Xəstəliklər (varsa)</p>
              <input value={diseases} onChange={(e) => setDiseases(e.target.value)} maxLength={500} className={cn(inputCls, 'mt-1.5')} placeholder="Şəkərli diabet, tiroid..." />
            </div>
          </div>

          <button type="button" disabled={saving} onClick={save}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--deep)] px-5 py-2.5 text-[13.5px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90 disabled:opacity-60">
            {saving ? <Loader2 className="size-4 animate-spin" /> : <CalendarCheck className="size-4" aria-hidden="true" />}
            Anketi yadda saxla
          </button>
        </>
      )}
    </div>
  )
}

// ---------- Yemək planım (danışan hesabında) ----------

function MealPlanCard() {
  const authToken = usePreLife((s) => s.authToken)
  const authUser = usePreLife((s) => s.authUser)
  const [plans, setPlans] = useState<PlanData[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!authToken) { setLoading(false); return }
    setLoading(true)
    try {
      const from = dateKeyOf(new Date())
      const to = dateKeyOf(new Date(Date.now() + 13 * 86400000))
      const r = await fetch(`/api/my/meal-plan?from=${from}&to=${to}`, { headers: { Authorization: `Bearer ${authToken}` }, cache: 'no-store' })
      const j = await r.json()
      if (r.ok) setPlans(j.plans ?? [])
    } finally {
      setLoading(false)
    }
  }, [authToken])

  useEffect(() => { load() }, [load])

  if (!authUser || !authToken) {
    return (
      <div className="pl-card mx-auto max-w-[560px] p-6 text-center">
        <Salad className="mx-auto size-7 text-[var(--muted)]" aria-hidden="true" />
        <p className="mt-3 text-[15px] font-bold">Yemək planın burada görünür</p>
        <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">
          Giriş et — dietoloqunun sənin üçün hazırladığı gün və öyün bazında plan burada açılır.
        </p>
      </div>
    )
  }

  const todayKey = dateKeyOf(new Date())

  return (
    <div className="space-y-3">
      {loading && <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Yüklənir...</div>}
      {!loading && plans.length === 0 && (
        <div className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">
          Hələ yemək planın yoxdur — dietoloq görüşündən sonra planın burada görünəcək.
        </div>
      )}
      {plans.map((p) => (
        <div key={p.id} className="pl-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Apple className="size-4 shrink-0 text-[var(--good)]" aria-hidden="true" />
            <p className="text-[15px] font-bold text-[var(--ink)]">
              {p.date === todayKey ? 'Bu gün' : p.date}
            </p>
            <span className="tag border-[var(--line-strong)] text-[var(--muted)]">{p.dietitianName}</span>
          </div>
          <ul className="mt-3 space-y-1.5">
            {p.meals.map((m, i) => (
              <li key={i} className="flex flex-wrap items-baseline gap-x-2 rounded-[10px] bg-[var(--tint)] px-3 py-2">
                <p className="text-[12px] font-bold uppercase tracking-wide text-[var(--muted)]">{m.meal}</p>
                <p className="min-w-0 flex-1 text-[13.5px] text-[var(--ink)]">{m.text}</p>
                {m.kcal ? <p className="text-[12px] font-semibold text-[var(--muted)]">{m.kcal} kcal</p> : null}
              </li>
            ))}
          </ul>
          {p.note && (
            <p className="mt-2.5 rounded-[10px] border border-[var(--line)] px-3 py-2 text-[12.5px] italic leading-relaxed text-[var(--muted)]">{p.note}</p>
          )}
        </div>
      ))}
    </div>
  )
}

// ---------- Bron modalı ----------

function BookingModal({ p, onClose, onBooked }: { p: DietCardData; onClose: () => void; onBooked: () => void }) {
  const { toast } = useToast()
  const authToken = usePreLife((s) => s.authToken)
  const days = useMemo(() => nextDays(10), [])
  const [date, setDate] = useState<string | null>(null)
  const [slots, setSlots] = useState<Slot[] | null>(null)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [time, setTime] = useState('')
  const [topic, setTopic] = useState(TOPICS[0])
  const [format, setFormat] = useState<'online' | 'inperson'>(p.sessionFormat === 'inperson' ? 'inperson' : 'online')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!date) return
    let alive = true
    setLoadingSlots(true)
    setTime('')
    fetch(`/api/dietitians/${p.id}/slots?date=${date}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Saatlar yüklənmədi'))))
      .then((j) => { if (alive) setSlots(j.slots ?? []) })
      .catch(() => { if (alive) setSlots([]) })
      .finally(() => { if (alive) setLoadingSlots(false) })
    return () => { alive = false }
  }, [date, p.id])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const confirm = async () => {
    if (!date || !time) return
    if (!authToken) {
      setError('Bron üçün giriş edin — sağ yuxarıdakı "Giriş" düyməsi.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const r = await fetch('/api/diet-bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ profileId: p.id, date, time, topic, note: note || undefined, format, isFirst: topic === 'İlk görüş' }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Bron alınmadı')
      toast({
        title: 'Tələb göndərildi ✓',
        description: `${p.name} · ${date} ${time} · ${topic}. Dietoloq qəbul etdikdə bildiriş gələcək.`,
      })
      onBooked()
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Server xətası')
    } finally {
      setBusy(false)
    }
  }

  const price = topic === 'İlk görüş' ? p.firstPrice : p.price
  const freeSlots = slots?.filter((s) => s.free) ?? []

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6" role="dialog" aria-modal="true" aria-label={`${p.name} — görüş ayır`}>
      <div className="pl-modal-backdrop absolute inset-0 bg-black/55 backdrop-blur-[10px]" onClick={onClose} aria-hidden="true" />

      <div className="pl-modal-pop relative z-10 max-h-[88dvh] w-full max-w-[560px] overflow-y-auto overscroll-contain rounded-[20px] border border-[var(--line)] bg-[var(--bg)] shadow-2xl">
        {/* Başlıq */}
        <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-[var(--line)] bg-[var(--bg)]/95 px-5 py-4 backdrop-blur-sm">
          {p.photo ? (
            <img src={p.photo} alt="" aria-hidden="true" className="size-11 shrink-0 rounded-full object-cover object-top" />
          ) : (
            <InitialsAvatar name={p.name} size="sm" className="!h-11 !w-11" />
          )}
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[15.5px] font-semibold text-[var(--ink)]">{p.name}</h3>
            <p className="truncate text-[13px] text-[var(--muted)]">
              {p.title} · {price} ₼ / {p.durationMin} dəq
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Bağla"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--raised)] text-[var(--muted)] transition-colors hover:text-[var(--ink)]">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5">
          {/* Tarix */}
          <p className="text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">Tarix seç</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {days.map((d) => (
              <button key={d.key} type="button" className="filter" data-active={date === d.key} onClick={() => setDate(d.key)}>
                {d.wd} · {d.day}
              </button>
            ))}
          </div>

          {/* Saatlar — yalnız BOŞ olanlar seçilə bilir */}
          {date && (
            <>
              <p className="mt-4 flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">
                <Clock className="size-3.5" aria-hidden="true" /> Saat
              </p>
              {loadingSlots && <p className="mt-2.5 text-[13px] text-[var(--muted)]">Saatlar yüklənir...</p>}
              {!loadingSlots && freeSlots.length === 0 && (
                <p className="mt-2.5 rounded-[12px] bg-[var(--tint)] p-3 text-[13px] leading-relaxed text-[var(--muted)]">
                  Bu gün dietoloqun açıq saatı yoxdur — başqa gün seç.
                </p>
              )}
              {freeSlots.length > 0 && (
                <div className="mt-2.5 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                  {freeSlots.map((s) => (
                    <button key={s.time} type="button" className="filter" data-active={time === s.time} onClick={() => setTime(s.time)}>
                      {s.time}
                    </button>
                  ))}
                </div>
              )}
              {slots && slots.some((s) => !s.free) && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {slots.filter((s) => !s.free).map((s) => (
                    <span key={s.time} className="tag border-[var(--line-strong)] text-[var(--muted)] line-through decoration-[var(--alert)]/60" title="Bu saat doludur">
                      {s.time}
                    </span>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Format */}
          {p.sessionFormat === 'both' && (
            <>
              <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">Format</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <button type="button" className="filter" data-active={format === 'online'} onClick={() => setFormat('online')}>
                  <Video className="mr-1 inline size-3.5" /> Online
                </button>
                <button type="button" className="filter" data-active={format === 'inperson'} onClick={() => setFormat('inperson')}>
                  <MapPin className="mr-1 inline size-3.5" /> Yüz üzə
                </button>
              </div>
            </>
          )}
          {format === 'inperson' && p.address && (
            <p className="mt-2 flex items-start gap-1.5 rounded-[12px] bg-[var(--tint)] p-3 text-[12.5px] leading-relaxed text-[var(--muted)]">
              <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" /> {p.address}
            </p>
          )}

          {/* Mövzu */}
          <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">Mövzu</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {TOPICS.map((t) => (
              <button key={t} type="button" className="filter" data-active={topic === t} onClick={() => setTopic(t)}>
                {t}
              </button>
            ))}
          </div>

          {/* Qeyd */}
          <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">Qeyd (istəyə görə)</p>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={500}
            placeholder="Hədəfini, ölçülərini qısaca yaz — dietoloq görəcək..."
            aria-label="Görüş öncəsi qeyd"
            className="mt-2.5 w-full resize-none rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none transition-colors focus:border-[var(--accent)]" />

          {error && <p className="mt-3 text-[13px] font-semibold text-[var(--alert)]">{error}</p>}

          <button type="button" onClick={confirm} disabled={!date || !time || busy}
            className={cn(
              'mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-[14.5px] font-semibold transition-opacity',
              date && time && !busy
                ? 'bg-[var(--deep)] text-[var(--deep-ink)] hover:opacity-90'
                : 'cursor-not-allowed bg-[var(--raised)] text-[var(--muted)]'
            )}>
            <CalendarCheck className="size-4" aria-hidden="true" />
            {date && time ? `Tələb göndər — ${price} ₼` : 'Tarix və saat seç'}
          </button>

          <p className="mt-2 text-center text-[11.5px] leading-relaxed text-[var(--muted)]">
            Dietoloq qəbul etdikdən sonra görüş &quot;Seanslarım&quot; bölməsində görünür.
          </p>
        </div>
      </div>
    </div>,
    document.body
  )
}

// ---------- Dietoloq kartı ----------

function DietCardView({ p, onBook }: { p: DietCardData; onBook: (p: DietCardData) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <article className="pl-card flex flex-col p-0">
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-[var(--r-lg)] bg-[var(--deep)]">
        {p.photo ? (
          <img src={p.photo} alt={`${p.name} — ${p.title}`} loading="lazy" decoding="async"
            className="h-full w-full object-cover object-top" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--tint)] to-[var(--raised)]">
            <InitialsAvatar name={p.name} size="lg" className="!h-20 !w-20 !text-[26px]" />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent" aria-hidden="true" />
        <div className="absolute bottom-2.5 left-3 flex items-center gap-2">
          <span className="rounded-full bg-black/55 px-2.5 py-1 text-[13px] font-bold text-white backdrop-blur-sm">
            {p.price} ₼
          </span>
          {p.sessionFormat !== 'inperson' && (
            <span className="flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[12.5px] font-semibold text-white backdrop-blur-sm">
              <Video className="size-3" aria-hidden="true" /> Online
            </span>
          )}
          {p.sessionFormat !== 'online' && (
            <span className="flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[12.5px] font-semibold text-white backdrop-blur-sm">
              <MapPin className="size-3" aria-hidden="true" /> Yüz üzə
            </span>
          )}
        </div>
        <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-[var(--good)] px-2.5 py-1 text-[11.5px] font-bold text-white">
          <BadgeCheck className="size-3.5" aria-hidden="true" /> Doğrulanıb
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[16.5px] font-semibold text-[var(--ink)]">{p.name}</h3>
        <p className="mt-0.5 text-[13.5px] text-[var(--muted)]">{p.title}</p>

        {/* Uzmanlıqlar */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {p.expertise.slice(0, 4).map((e) => (
            <span key={e} className="tag">{EXPERTISE_LABEL[e] ?? e}</span>
          ))}
        </div>

        <p className="mt-3 text-[14px] leading-relaxed text-[var(--muted)]">{p.about}</p>
        <p className="mt-2.5 flex items-center gap-1 text-[12.5px] text-[var(--muted)]">
          <Globe className="size-3.5 shrink-0" aria-hidden="true" /> {p.languages.join(', ')}
        </p>

        {open && (
          <div className="mt-3 space-y-2 border-t border-[var(--line)] pt-3">
            {p.education && <p className="text-[12.5px] leading-relaxed text-[var(--muted)]"><b className="text-[var(--ink)]">Təhsil:</b> {p.education}</p>}
            {p.certificates && <p className="text-[12.5px] leading-relaxed text-[var(--muted)]"><b className="text-[var(--ink)]">Sertifikatlar:</b> {p.certificates}</p>}
            <p className="text-[12.5px] leading-relaxed text-[var(--muted)]"><b className="text-[var(--ink)]">Müddət:</b> ~{p.durationMin} dəq · <b className="text-[var(--ink)]">İlk görüş:</b> {p.firstPrice} ₼</p>
            {p.address && p.sessionFormat !== 'online' && (
              <p className="text-[12.5px] leading-relaxed text-[var(--muted)]"><b className="text-[var(--ink)]">Ünvan:</b> {p.address}</p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              {p.instagram && <a href={p.instagram} target="_blank" rel="noreferrer" className="tag hover:text-[var(--ink)]">Instagram</a>}
              {p.whatsapp && <a href={`https://wa.me/${p.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="tag hover:text-[var(--ink)]">WhatsApp</a>}
              {p.linkedin && <a href={p.linkedin} target="_blank" rel="noreferrer" className="tag hover:text-[var(--ink)]">LinkedIn</a>}
              {p.web && <a href={p.web} target="_blank" rel="noreferrer" className="tag hover:text-[var(--ink)]">Vebsayt</a>}
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => onBook(p)}
            className="rounded-full bg-[var(--deep)] px-5 py-2.5 text-[13.5px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90">
            Görüş ayır
          </button>
          <button type="button" onClick={() => setOpen((o) => !o)}
            className="rounded-full border border-[var(--line-strong)] px-4 py-2.5 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]">
            {open ? 'Daha az' : 'Profilə bax'}
          </button>
        </div>
      </div>
    </article>
  )
}

// ---------- Əsas görünüş ----------

export default function DietoloqlarView() {
  const authUser = usePreLife((s) => s.authUser)

  // Bədən təhlili formaları
  const [sex, setSex] = useState<Sex>('kişi')
  const [age, setAge] = useState('30')
  const [height, setHeight] = useState('175')
  const [weight, setWeight] = useState('76')
  const [waist, setWaist] = useState('85')
  const [hip, setHip] = useState('95')
  const [shoulder, setShoulder] = useState('')

  const nAge = Number(age)
  const nHeight = Number(height)
  const nWeight = Number(weight)
  const nWaist = Number(waist)
  const nHip = Number(hip)
  const nShoulder = Number(shoulder)

  const inputsValid = nAge > 0 && nHeight > 0 && nWeight > 0
  const waistValid = nWaist > 0
  const hipValid = nHip > 0

  const bmi = nWeight / Math.pow(nHeight / 100, 2)

  let fat = 0
  if (inputsValid) {
    const raw = calcFat(sex, bmi, nAge)
    if (Number.isFinite(raw)) fat = Math.max(raw, 0)
  }
  const resultValid = inputsValid && fat > 0
  const lean = nWeight * (1 - fat / 100)

  /** V-forma nisbəti — çiyin / bel (ideal ~1.6) */
  const vRatio = nShoulder > 0 && waistValid ? nShoulder / nWaist : null
  const vLabel =
    vRatio == null ? null
      : vRatio >= 1.55 ? 'Ideal V-forma'
      : vRatio >= 1.4 ? 'Yaxşı balans'
      : 'Genişlənməyə meyilli'

  /** Bel / boy nisbəti — qarın yağı riski */
  const whtr = waistValid && nHeight > 0 ? nWaist / nHeight : null
  /** Bel / çanaq nisbəti — yalnız qadınlar */
  const whr = sex === 'qadın' && waistValid && hipValid ? nWaist / nHip : null

  const stats: { value: string; label: string; sub?: string }[] = [
    { value: `${fat.toFixed(1)}%`, label: 'Bədən yağı', sub: fatCategory(sex, fat) },
    { value: `${((nWeight * fat) / 100).toFixed(1)} kq`, label: 'Yağ kütləsi', sub: 'təxmini' },
    { value: `${lean.toFixed(1)} kq`, label: 'Yağsız kütlə', sub: 'su, kas, sümük' },
    { value: `${(lean * 0.5).toFixed(1)} kq`, label: 'Kas kütləsi', sub: 'təxmini əzələ' },
    { value: bmi.toFixed(1), label: 'BMI', sub: bmiCategory(bmi) },
    { value: `~${Math.round(nWeight * 1.8)} q / gün`, label: 'Zülal hədəfin' },
  ]
  if (whtr != null) stats.push({ value: whtr.toFixed(2), label: 'Bel / boy nisbəti', sub: whtrCategory(whtr) })
  if (vRatio != null) stats.push({ value: vRatio.toFixed(2), label: 'V-forma nisbəti', sub: vLabel ?? undefined })
  if (whr != null) stats.push({ value: whr.toFixed(2), label: 'Bel / çanaq nisbəti', sub: whrCategory(whr) })

  // Dietoloq kataloqu (canlı)
  const [list, setList] = useState<DietCardData[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [q, setQ] = useState('')
  const [qDebounced, setQDebounced] = useState('')
  const [expertise, setExpertise] = useState<'' | string>('')
  const [format, setFormat] = useState<'' | 'online' | 'inperson'>('')
  const [lang, setLang] = useState<'' | 'az' | 'en' | 'ru'>('')
  const [maxPrice, setMaxPrice] = useState<'' | '50' | '100'>('')
  const [booking, setBooking] = useState<DietCardData | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setFailed(false)
    const params = new URLSearchParams()
    if (qDebounced) params.set('q', qDebounced)
    if (expertise) params.set('expertise', expertise)
    if (format) params.set('format', format)
    if (lang === 'az') params.set('lang', 'azərbaycan')
    if (lang === 'en') params.set('lang', 'english')
    if (lang === 'ru') params.set('lang', 'rus')
    if (maxPrice) params.set('maxPrice', maxPrice)
    try {
      const r = await fetch(`/api/dietitians?${params}`, { cache: 'no-store' })
      if (!r.ok) throw new Error(String(r.status))
      const j = await r.json()
      setList(j.dietitians ?? [])
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [qDebounced, expertise, format, lang, maxPrice])

  useEffect(() => { load() }, [load, reloadKey])

  useEffect(() => {
    const t = setTimeout(() => setQDebounced(q), 250)
    return () => clearTimeout(t)
  }, [q])

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Diet · Dietoloqlar"
        title="Dietoloqlar"
        sub="Doğrulanmış mütəxəssislər — uzmanlığa, format və qiymətə görə filtrlə, boş saatdan görüş ayır"
      />

      {/* Bölmə 1 — Bədən təhlili */}
      <SectionHead eyebrow="Bədən təhlili" title="Bədən təhlili — yağ və kas nisbəti" />

      <p className="max-w-2xl text-[15px] leading-relaxed text-[var(--muted)]">
        Arıqlama ya da kütlə üçün: yağ oranı, kas kütləsi və zülal norması hesablanır (yaş, boy
        və çəki əsaslı Deurenberg sxemi). Heç bir sahədə hədd yoxdur — öz rəqəmlərini daxil et.
      </p>

      <div className="pl-card mt-4 p-5">
        <div className="flex flex-wrap gap-2">
          {(['kişi', 'qadın'] as Sex[]).map((s) => (
            <button key={s} type="button" className="filter" data-active={sex === s} onClick={() => setSex(s)}>
              {s === 'kişi' ? 'Kişi' : 'Qadın'}
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Yaş (il)" value={age} onChange={setAge} />
          <Field label="Boy (sm)" value={height} onChange={setHeight} note="Ayaqqabısız, divara söykənərək" />
          <Field label="Çəki (kq)" value={weight} onChange={setWeight} />
          <Field label="Bel çevrəsi (sm)" value={waist} onChange={setWaist} note="Göbəyin üstü, ən dar yer" />
          <Field label="Çiyin çevrəsi (sm — V-forma)" value={shoulder} onChange={setShoulder} note="Deltoidlərin eni, istəyə görə" />
          {sex === 'qadın' && (
            <Field label="Çanaq çevrəsi (sm)" value={hip} onChange={setHip} note="Kalçanın ən enli yeri — yalnız qadınlar" />
          )}
        </div>
      </div>

      <TipNote>
        <Ruler className="mr-1 inline size-3.5" aria-hidden="true" />
        Bel və çiyin çevrəsini lentə ilə istirahət halında ölç — nəticə dərhal aşağıda yenilənir.
      </TipNote>

      {resultValid ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
              <p className="text-2xl font-bold text-[var(--accent-text)]">{s.value}</p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">{s.label}</p>
              {s.sub && <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">{s.sub}</p>}
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-[16px] bg-[var(--tint)] p-5 text-center text-[14px] text-[var(--muted)]">
          Məlumatları daxil et — yaş, boy və çəki kifayətdir, nəticə dərhal hesablanacaq
        </div>
      )}

      <TipNote>İdman edənlər üçün 1.8 q/kq norması — Bol proteinli planlarına uyğundur.</TipNote>

      {/* Ölçü təlimatı */}
      <SectionHead eyebrow="Lentə ilə düzgün ölçü" title="Bədən hissələri — haradan ölçülür" />
      <div className="flex flex-col gap-4">
        {MEASURE_GUIDE.map((g) => (
          <article key={g.part} className="pl-card p-5 sm:p-6">
            <p className="text-[17px] font-semibold text-[var(--ink)]">{g.part}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink)]">{g.how}</p>
            <p className="mt-3 rounded-[12px] bg-[var(--tint)] p-3 text-[14px] leading-relaxed text-[var(--muted)]">
              <span className="font-semibold text-[var(--accent-text)]">Nə üçün: </span>
              {g.why}
            </p>
          </article>
        ))}
      </div>

      {/* Cədvəllər */}
      <SectionHead eyebrow="İstinad" title="Yağ və zülal cədvəlləri" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">Yağ nisbəti cədvəli — kişilər</p>
          <div className="mt-2 flex flex-col gap-1.5">
            {FAT_TABLE_M.map(([range, cat]) => (
              <div key={range} className="flex justify-between rounded-[12px] bg-[var(--tint)] px-4 py-3 text-[15px]">
                <span className="font-semibold">{range}</span>
                <span className="text-[var(--muted)]">{cat}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">Zülal norması — məqsədə görə</p>
          <div className="mt-2 flex flex-col gap-1.5">
            {PROTEIN_TABLE.map(([range, desc]) => (
              <div key={range} className="flex flex-wrap justify-between gap-x-3 rounded-[12px] bg-[var(--tint)] px-4 py-3 text-[15px]">
                <span className="font-semibold">{range}</span>
                <span className="text-[var(--muted)]">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Danışan anketi */}
      <SectionHead eyebrow="Danışan anketi" title="Dietoloqun üçün anketini doldur" />
      <SurveyCard />
      <TipNote>
        Anketi yalnız SƏN və görüş aldığın öz dietoloqun görür. Dietoloq bu məlumatlarla sənə
        gün və öyün bazında yemək planı qurur — plan aşağıda, hesabında görünür.
      </TipNote>

      {/* Dietoloqlar — canlı kataloq */}
      <SectionHead eyebrow="Birlikdə həll edək" title="Dietoloqlar — doğrulanmış mütəxəssislər" />

      <div className="pl-card mt-4 flex flex-col gap-4 p-4 sm:p-5">
        <label className="flex items-center gap-2.5 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 transition-colors focus-within:border-[var(--accent)]">
          <Search className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Ad, unvan və ya uzmanlık axtar..." aria-label="Dietoloq axtar"
            className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]" />
        </label>

        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="size-3.5 text-[var(--muted)]" aria-hidden="true" />

          {/* Uzmanlıq */}
          <button type="button" className="filter" data-active={expertise === ''} onClick={() => setExpertise('')}>Hər uzmanlık</button>
          {EXPERTISE_OPTIONS.map((e) => (
            <button key={e.key} type="button" className="filter" data-active={expertise === e.key} onClick={() => setExpertise(e.key)}>
              {e.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Format */}
          <button type="button" className="filter" data-active={format === ''} onClick={() => setFormat('')}>Hər format</button>
          <button type="button" className="filter" data-active={format === 'online'} onClick={() => setFormat('online')}>Online</button>
          <button type="button" className="filter" data-active={format === 'inperson'} onClick={() => setFormat('inperson')}>Yüz üzə</button>

          <span className="mx-1 h-5 w-px bg-[var(--line)]" aria-hidden="true" />

          {/* Dil */}
          <button type="button" className="filter" data-active={lang === ''} onClick={() => setLang('')}>Hər dil</button>
          {([['az', 'Azərbaycan'], ['en', 'English'], ['ru', 'Русский']] as const).map(([k, l]) => (
            <button key={k} type="button" className="filter" data-active={lang === k} onClick={() => setLang(k)}>{l}</button>
          ))}

          <span className="mx-1 h-5 w-px bg-[var(--line)]" aria-hidden="true" />

          {/* Qiymət */}
          <button type="button" className="filter" data-active={maxPrice === ''} onClick={() => setMaxPrice('')}>Hər qiymət</button>
          <button type="button" className="filter" data-active={maxPrice === '50'} onClick={() => setMaxPrice('50')}>≤ 50 ₼</button>
          <button type="button" className="filter" data-active={maxPrice === '100'} onClick={() => setMaxPrice('100')}>≤ 100 ₼</button>
        </div>
      </div>

      {/* Nəticələr */}
      <div className="mt-6">
        <SectionHead eyebrow="Canlı siyahı" title={loading ? 'Yüklənir...' : `${list.length} doğrulanmış dietoloq`} />

        {failed && (
          <div className="pl-card p-5 text-center">
            <p className="text-[14px] font-semibold text-[var(--alert)]">Siyahı yüklənmədi</p>
            <button type="button" onClick={() => setReloadKey((k) => k + 1)}
              className="mt-2.5 rounded-full bg-[var(--raised)] px-4 py-2 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]">
              Yenidən cəhd et
            </button>
          </div>
        )}

        {!failed && !loading && list.length === 0 && (
          <div className="rounded-[16px] bg-[var(--tint)] p-5 text-center text-[14px] text-[var(--muted)]">
            Bu filtrə uyğun dietoloq tapılmadı — filtrləri dəyiş.
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <DietCardView key={p.id} p={p} onBook={setBooking} />
          ))}
        </div>
      </div>

      <TipNote>
        Hər dietoloqun boş saatları təqvimdən gəlir — dolu saatlar görünür amma seçilə bilməz.
        Bron göndərəndən sonra dietoloq qəbul edənə qədər status &quot;gözləyir&quot;; cavab
        &quot;Seanslarım&quot; bölməsində görünür.
      </TipNote>

      {/* Yemək planım — danışan hesabında */}
      <SectionHead eyebrow="Yemək planım" title="Öz dietoloqunun hazırladığı gün planın" />
      <MealPlanCard />
      {!authUser && (
        <TipNote>
          <UserRound className="mr-1 inline size-3.5" aria-hidden="true" />
          Giriş edəndən sonra anketin və yemək planların hesabına bağlı şəkildə burada açılır.
        </TipNote>
      )}

      {/* Bron modalı */}
      {booking && (
        <BookingModal p={booking} onClose={() => setBooking(null)} onBooked={() => undefined} />
      )}
    </div>
  )
}
