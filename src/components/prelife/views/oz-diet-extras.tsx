'use client'

// "Öz İşim" — DİETOLOQ panelinin özəl tabları.
//   • DietProfileTab — profil (uzmanlıq: kilo verme / kilo alma / sporcu / çocuk beslenmesi)
//   • DietSurveysTab — öz danışanlarının anketləri (boy, kilo, yaş, hedef, alerji, xəstəliklər)
//   • DietPlansTab   — gün və öyün bazında yemək planı (danışan hesabında görünür)
// GİZLİLİK: anket və planı yalnız danışanın özü və ÖZ dietoloqu görür — server tərəfdə təmin olunur.

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Ban, ClipboardList, Loader2, PencilLine, Plus, Salad, Trash2, Utensils } from 'lucide-react'
import { TipNote } from '@/components/prelife/view-shell'
import { InitialsAvatar } from '@/components/prelife/initials-avatar'
import { dateKey } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import { EXPERTISE_OPTIONS, GOAL_LABEL, MEAL_SLOTS } from '@/lib/diet'

// ---------- Köməkçilər (tarix) ----------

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

function prettyWhen(iso: string): string {
  const dt = new Date(iso)
  const hm = `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`
  return dateKey(dt.getTime()) === dateKey() ? `bugün ${hm}` : `${dt.getDate()} ${MONTHS[dt.getMonth()]}, ${hm}`
}

// ---------- Profil tabı (dietoloq) ----------

interface DietProfileData {
  photo: string
  title: string
  about: string
  education: string
  certificates: string
  expertise: string // "kilo-verme,sporcu" açar sözləri
  sessionFormat: string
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
}

export function DietProfileTab({ token, onVerified }: { token: string; onVerified: (v: boolean) => void }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [photo, setPhoto] = useState('')
  const [title, setTitle] = useState('')
  const [about, setAbout] = useState('')
  const [education, setEducation] = useState('')
  const [certificates, setCertificates] = useState('')
  const [expertise, setExpertise] = useState('kilo-verme')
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
      const r = await fetch('/api/diet/profile', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      const p = j.profile as DietProfileData
      const me = j.me as { phone?: string | null } | undefined
      setVerified(p.verified)
      onVerified(p.verified)
      setPhoto(p.photo || '')
      setTitle(p.title || '')
      setAbout(p.about || '')
      setEducation(p.education || '')
      setCertificates(p.certificates || '')
      setExpertise(p.expertise || 'kilo-verme')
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
      const r = await fetch('/api/diet/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          photo, title, about, education, certificates, expertise,
          sessionFormat, address, languages, price, firstPrice, durationMin,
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

  const PHOTOS = [
    '/images/dietoloqlar/sabina.jpg',
    '/images/dietoloqlar/emin.jpg',
    '/images/dietoloqlar/ayten.jpg',
    '/images/dietoloqlar/konul.jpg',
    '/images/dietoloqlar/revan.jpg',
    '/images/dietoloqlar/nurlan.jpg',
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
              görüş qəbul edilmir. Sənədlərinizi &quot;Doğrulama&quot; tabından yükləyin.
            </p>
          </div>
        </div>
      )}

      <div className="pl-card p-5">
        {/* Foto seçimi */}
        <p className={labelCls}>Foto</p>
        <div className="mt-2 flex items-center gap-2 overflow-x-auto pb-1">
          <button type="button" onClick={() => setPhoto('')} aria-label="Şəklsiz (baş hərflər)"
            className={cn('flex size-14 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
              photo === '' ? 'border-[var(--accent)] bg-[var(--accent)]/10' : 'border-[var(--line)] opacity-70 hover:opacity-100')}>
            <InitialsAvatar name="Şəklsiz" size="sm" className="!h-9 !w-9 !text-[12px]" />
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
          Hazır portretlərdən birini seç və ya &quot;şəklsiz&quot; burax — kartda adının baş hərfləri göstərilir.
        </p>

        <p className={cn(labelCls, 'mt-4')}>Unvan</p>
        <input value={title} onChange={(e) => setTitle(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="Məs. Kliniki dietoloq" />

        <p className={cn(labelCls, 'mt-4')}>Hakkında</p>
        <textarea value={about} onChange={(e) => setAbout(e.target.value)} rows={3} className={cn(inputCls, 'mt-1.5 resize-none')} placeholder="Özünüz və iş tərziniz haqqında qısa..." />

        <p className={cn(labelCls, 'mt-4')}>Təhsil</p>
        <textarea value={education} onChange={(e) => setEducation(e.target.value)} rows={2} className={cn(inputCls, 'mt-1.5 resize-none')} placeholder="Universitet, dərəcə, ixtisas..." />

        <p className={cn(labelCls, 'mt-4')}>Sertifikat və akreditasiyalar</p>
        <textarea value={certificates} onChange={(e) => setCertificates(e.target.value)} rows={2} className={cn(inputCls, 'mt-1.5 resize-none')} placeholder="Peşəkar birliklər, təlimlər..." />

        {/* UZMANLIK — yaş grubu + terapi yöntemi YERİNƏ */}
        <p className={cn(labelCls, 'mt-4')}>Uzmanlıq sahələri</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {EXPERTISE_OPTIONS.map((e) => {
            const on = expertise.split(',').includes(e.key)
            return (
              <button key={e.key} type="button" className="filter" data-active={on}
                onClick={() => {
                  const cur = expertise.split(',').filter(Boolean)
                  setExpertise(on ? cur.filter((x) => x !== e.key).join(',') : [...cur, e.key].join(','))
                }}>
                {e.label}
              </button>
            )
          })}
        </div>
        <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--muted)]">
          Uzmanlıqlarınız kataloqdakı filturdə görünür — danışanlar buradan seçir.
        </p>

        <p className={cn(labelCls, 'mt-4')}>Görüş formatı</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {[['online', 'Online'], ['inperson', 'Yüz üzə'], ['both', 'Hər ikisi']].map(([k, label]) => (
            <button key={k} type="button" className="filter" data-active={sessionFormat === k} onClick={() => setSessionFormat(k)}>{label}</button>
          ))}
        </div>

        {sessionFormat !== 'online' && (
          <>
            <p className={cn(labelCls, 'mt-4')}>Yüz üzə görüş üçün ünvan</p>
            <input value={address} onChange={(e) => setAddress(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="Bakı, dəqiq ünvan..." />
          </>
        )}

        <p className={cn(labelCls, 'mt-4')}>Diller (vergüllə)</p>
        <input value={languages} onChange={(e) => setLanguages(e.target.value)} className={cn(inputCls, 'mt-1.5')} placeholder="Azərbaycan dili,English,Russian" />

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <p className={labelCls}>Görüş ücreti (₼)</p>
            <input type="number" min={0} value={price} onChange={(e) => setPrice(Number(e.target.value))} className={cn(inputCls, 'mt-1.5')} />
          </div>
          <div>
            <p className={labelCls}>İlk görüş ücreti (₼)</p>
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

// ---------- Anketlər tabı (danışan anketləri) ----------

interface DietSurveyRow {
  id: string
  client: { id: string; name: string }
  heightCm: number
  weightKg: number
  age: number
  goal: string
  allergies: string
  diseases: string
  updatedAt: string
}

/** BMI — anket kartında dərhal görünür */
function bmiOf(h: number, w: number): string {
  const bmi = w / Math.pow(h / 100, 2)
  if (!Number.isFinite(bmi)) return '—'
  return bmi.toFixed(1)
}

export function DietSurveysTab({ token }: { token: string }) {
  const [data, setData] = useState<{ surveys: DietSurveyRow[]; missing: { id: string; name: string }[] } | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch('/api/diet/surveys', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
      if (r.ok) setData(await r.json())
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => { load() }, [load])

  if (loading) return <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Yüklənir...</div>
  if (!data) return <div className="pl-card p-5 text-center text-[14px] text-[var(--alert)]">Anketlər yüklənmədi.</div>

  const { surveys, missing } = data

  if (surveys.length === 0 && missing.length === 0) {
    return (
      <div className="space-y-4">
        <div className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">
          Anket yoxdur — danışanlarınız görüş tələb göndərəndə anketləri burada görünür.
        </div>
        <TipNote>
          Danışan anketi (boy, kilo, yaş, hədəf, alerji, xəstəliklər) yalnız danışanın özü və SİZ görürsünüz —
          başqa dietoloqlar və baş admin buna baxa bilməz.
        </TipNote>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {missing.length > 0 && (
        <div className="pl-card flex flex-wrap items-center gap-2 border-[var(--accent)]/40 p-4">
          <ClipboardList className="size-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
          <p className="min-w-0 flex-1 text-[13px] leading-relaxed text-[var(--muted)]">
            <span className="font-bold text-[var(--ink)]">Anket gözlənilir:</span>{' '}
            {missing.map((m) => m.name).join(', ')} — danışan &quot;Dietoloqlar&quot; bölməsindəki anketi dolduran kimi burada açılır.
          </p>
        </div>
      )}

      <div className="space-y-2.5">
        {surveys.map((sv) => (
          <div key={sv.id} className="pl-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--deep)] text-[13px] font-bold text-[var(--deep-ink)]" aria-hidden="true">
                {sv.client.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}
              </span>
              <p className="text-[15px] font-bold text-[var(--ink)]">{sv.client.name}</p>
              <span className="tag shrink-0 border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]">{GOAL_LABEL[sv.goal] ?? sv.goal}</span>
              <span className="ml-auto text-[11.5px] text-[var(--muted)]">{prettyWhen(sv.updatedAt)}</span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                ['Boy', `${sv.heightCm} sm`],
                ['Kilo', `${sv.weightKg} kq`],
                ['Yaş', `${sv.age}`],
                ['BMI', bmiOf(sv.heightCm, sv.weightKg)],
              ].map(([l, v]) => (
                <div key={l} className="rounded-[12px] bg-[var(--tint)] p-3 text-center">
                  <p className="text-[15.5px] font-extrabold text-[var(--ink)]">{v}</p>
                  <p className="mt-0.5 text-[10.5px] font-bold uppercase tracking-wide text-[var(--muted)]">{l}</p>
                </div>
              ))}
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <div className="rounded-[12px] border border-[var(--line)] p-3">
                <p className="text-[10.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Alerjilər</p>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink)]">{sv.allergies || '—'}</p>
              </div>
              <div className="rounded-[12px] border border-[var(--line)] p-3">
                <p className="text-[10.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Xəstəliklər</p>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink)]">{sv.diseases || '—'}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <TipNote>
        Anketi yalnız SİZ (danışanın öz dietoloqu kimi) və danışanın özü görür. Yemək planını bu məlumatlara
        əsaslanaraq &quot;Yemək planları&quot; tabında qurursunuz.
      </TipNote>
    </div>
  )
}

// ---------- Yemək planları tabı (gün və öyün bazında) ----------

interface MealEntry { meal: string; text: string; kcal?: number }
interface PlanRow {
  id: string
  clientId: string
  clientName: string
  date: string
  meals: MealEntry[]
  note: string
  updatedAt: string
}
interface ClientRow { id: string; name: string; email: string; phone: string | null; sessions: number; isNew: boolean }

export function DietPlansTab({ token }: { token: string }) {
  const { toast } = useToast()
  const [plans, setPlans] = useState<PlanRow[]>([])
  const [clients, setClients] = useState<ClientRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  // Yeni/redaktə formu
  const [clientId, setClientId] = useState('')
  const [date, setDate] = useState(dateKey())
  const [meals, setMeals] = useState<Record<string, { text: string; kcal: string }>>(
    () => Object.fromEntries(MEAL_SLOTS.map((m) => [m.key, { text: '', kcal: '' }]))
  )
  const [note, setNote] = useState('')
  const [editId, setEditId] = useState<string | null>(null)

  const days = useMemo(() => nextDays(14), [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [pr, st] = await Promise.all([
        fetch('/api/diet/plans', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' }),
        fetch('/api/diet/stats', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' }),
      ])
      if (pr.ok) setPlans((await pr.json()).plans ?? [])
      if (st.ok) setClients((await st.json()).clients.rows ?? [])
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => { load() }, [load])

  const resetForm = () => {
    setClientId('')
    setDate(dateKey())
    setMeals(Object.fromEntries(MEAL_SLOTS.map((m) => [m.key, { text: '', kcal: '' }])))
    setNote('')
    setEditId(null)
  }

  const save = async () => {
    if (!clientId) {
      toast({ title: 'Danışan seçin' })
      return
    }
    const payload: MealEntry[] = MEAL_SLOTS
      .map((m) => ({
        meal: m.label,
        text: (meals[m.key]?.text ?? '').trim(),
        kcal: Number(meals[m.key]?.kcal) > 0 ? Number(meals[m.key]?.kcal) : undefined,
      }))
      .filter((m) => m.text)
    if (payload.length === 0) {
      toast({ title: 'Ən azı bir öyün doldurun' })
      return
    }
    setSaving(true)
    try {
      const r = await fetch('/api/diet/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ clientId, date, meals: payload, note: note || undefined }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Yadda saxlanmadı')
      toast({ title: editId ? 'Plan yeniləndi' : 'Plan hazırlandı 🥗', description: 'Danışan öz hesabında görür və bildiriş aldı.' })
      resetForm()
      await load()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    } finally {
      setSaving(false)
    }
  }

  const edit = (p: PlanRow) => {
    setEditId(p.id)
    setClientId(p.clientId)
    setDate(p.date)
    const next: Record<string, { text: string; kcal: string }> = Object.fromEntries(MEAL_SLOTS.map((m) => [m.key, { text: '', kcal: '' }]))
    for (const m of p.meals) {
      const slot = MEAL_SLOTS.find((s) => s.label === m.meal)
      if (slot) next[slot.key] = { text: m.text, kcal: m.kcal ? String(m.kcal) : '' }
    }
    setMeals(next)
    setNote(p.note || '')
    // formun göründüyü yerə sürüşdür
    document.getElementById('diet-plan-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const remove = async (id: string) => {
    setBusyId(id)
    try {
      const r = await fetch(`/api/diet/plans?id=${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
      if (!r.ok) throw new Error((await r.json()).error)
      toast({ title: 'Plan silindi' })
      if (editId === id) resetForm()
      await load()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Alınmadı' })
    } finally {
      setBusyId(null)
    }
  }

  const inputCls = 'w-full rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none transition-colors focus:border-[var(--accent)]'
  const labelCls = 'block text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]'

  return (
    <div className="space-y-4">
      {/* Plan qurma formu */}
      <div id="diet-plan-form" className="pl-card p-5">
        <div className="flex items-center gap-2">
          <Utensils className="size-4 text-[var(--accent-text)]" aria-hidden="true" />
          <p className="text-[15px] font-bold text-[var(--ink)]">{editId ? 'Planı redaktə et' : 'Yeni gün planı'}</p>
        </div>

        {clients.length === 0 ? (
          <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--muted)]">
            Plan yaza bilmək üçün əvvəlcə danışanın səndən görüş tələb etməli və ya mövcud danışanın olmalıdır.
          </p>
        ) : (
          <>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <p className={labelCls}>Danışan</p>
                <select value={clientId} onChange={(e) => setClientId(e.target.value)}
                  className={cn(inputCls, 'mt-1.5 cursor-pointer')}>
                  <option value="">— danışan seç —</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <p className={labelCls}>Gün</p>
                <select value={date} onChange={(e) => setDate(e.target.value)}
                  className={cn(inputCls, 'mt-1.5 cursor-pointer')}>
                  {days.map((d) => (
                    <option key={d} value={d}>{wdOf(d)} · {prettyDate(d)}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Öyünlər — gün və öyün bazında */}
            <div className="mt-4 space-y-2.5">
              {MEAL_SLOTS.map((m) => (
                <div key={m.key} className="grid gap-2 sm:grid-cols-[150px_1fr_88px] sm:items-center">
                  <p className="text-[12.5px] font-bold text-[var(--ink)]">{m.label}</p>
                  <input
                    value={meals[m.key]?.text ?? ''}
                    onChange={(e) => setMeals((s) => ({ ...s, [m.key]: { ...(s[m.key] ?? { text: '', kcal: '' }), text: e.target.value } }))}
                    placeholder="Məs. Yulaf, süd, banan"
                    className={inputCls}
                  />
                  <input
                    type="number" min={0} inputMode="numeric"
                    value={meals[m.key]?.kcal ?? ''}
                    onChange={(e) => setMeals((s) => ({ ...s, [m.key]: { ...(s[m.key] ?? { text: '', kcal: '' }), kcal: e.target.value } }))}
                    placeholder="kcal"
                    aria-label={`${m.label} kaloriyası`}
                    className={cn(inputCls, 'text-center')}
                  />
                </div>
              ))}
            </div>

            <p className={cn(labelCls, 'mt-4')}>Qeyd (istəyə görə)</p>
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500}
              placeholder="Məs. Su: 2L; şəkəri azalt" className={cn(inputCls, 'mt-1.5')} />

            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" disabled={saving || !clientId} onClick={save}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-5 py-2.5 text-[13.5px] font-bold text-[var(--deep-ink)] transition-opacity hover:opacity-90 disabled:opacity-50">
                {saving ? <Loader2 className="size-4 animate-spin" /> : editId ? <PencilLine className="size-4" /> : <Plus className="size-4" />}
                {editId ? 'Yenilə' : 'Planı hazırla'}
              </button>
              {editId && (
                <button type="button" onClick={resetForm}
                  className="rounded-full bg-[var(--raised)] px-4 py-2.5 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]">
                  Redaktəni ləğv et
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* Mövcud planlar */}
      {loading && <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Yüklənir...</div>}
      {!loading && plans.length === 0 && (
        <div className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">Hələ plan yazılmayıb.</div>
      )}
      <div className="space-y-2.5">
        {plans.map((p) => (
          <div key={p.id} className="pl-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Salad className="size-4 shrink-0 text-[var(--good)]" aria-hidden="true" />
              <p className="text-[14.5px] font-bold text-[var(--ink)]">{p.clientName}</p>
              <span className="tag shrink-0 border-[var(--line-strong)] text-[var(--muted)]">{wdOf(p.date)}, {prettyDate(p.date)}</span>
              <span className="ml-auto flex shrink-0 gap-1.5">
                <button type="button" onClick={() => edit(p)}
                  className="rounded-full bg-[var(--tint)] px-3 py-1.5 text-[12px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]">
                  Redaktə
                </button>
                <button type="button" disabled={busyId === p.id} onClick={() => remove(p.id)} aria-label="Planı sil"
                  className="rounded-full p-1.5 text-[var(--muted)] transition-colors hover:bg-[var(--alert)]/10 hover:text-[var(--alert)] disabled:opacity-50">
                  {busyId === p.id ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" aria-hidden="true" />}
                </button>
              </span>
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
              <p className="mt-2.5 rounded-[10px] border border-[var(--line)] px-3 py-2 text-[12.5px] italic leading-relaxed text-[var(--muted)]">
                {p.note}
              </p>
            )}
          </div>
        ))}
      </div>

      <TipNote>
        Gün və öyün bazında yazdığın plan danışanın hesabında — &quot;Qidalanma → Dietoloqlar&quot; bölməsində görünür.
        Planı yalnız SİZ və danışan özü görür.
      </TipNote>
    </div>
  )
}
