'use client'

// Öz İşim — SALON SAHİBİ əlavə tabları (bölmə 4: spor salonu).
//   • SalonInfoTab  — salon yarat/redaktə (ad, ünvan, saatlar, şəkillər, günlük/
//                     aylıq/illik qiymətlər, işletme sənədi). Status: gözləyir → onaylı.
//   • EquipmentTab  — ekipmanlar: ad + sayı (əlavə / redaktə / sil).
//   • TrainersTab   — antrenörler: ad, ixtisas, məlumat, foto, SERTİFİKAT yüklə;
//                     yoxla → ONAYLA (onaysız ictimaiyyətdə görünməz).
import { useCallback, useEffect, useRef, useState } from 'react'
import { BadgeCheck, Building2, Dumbbell, FileCheck2, ImagePlus, Loader2, Plus, Trash2, UserCheck, UserRound, UserX } from 'lucide-react'
import { apiJson, authHeaders, fileToUploadDataUrl } from '@/lib/client-upload'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

export interface OwnerSalon {
  id: string
  name: string
  address: string
  city: string
  workingHours: string
  photos: string[]
  prices: { daily: number; monthly: number; yearly: number }
  documentUrl: string
  status: string
  rejectReason: string
  equipment: { id: string; name: string; qty: number }[]
  trainers: { id: string; name: string; specialty: string; info: string; photo: string; certificateUrl: string; approved: boolean }[]
}

const STATUS_LABEL: Record<string, string> = { pending: 'Onay gözləyir', approved: 'Təsdiqlənib ✓', rejected: 'Rədd edilib' }
const STATUS_TONE: Record<string, string> = {
  pending: 'border-[var(--line-strong)] text-[var(--muted)]',
  approved: 'border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]',
  rejected: 'border-[var(--alert)]/40 bg-[var(--alert)]/10 text-[var(--alert)]',
}

export function useMySalons(token: string) {
  const [salons, setSalons] = useState<OwnerSalon[] | null>(null)
  const load = useCallback(async () => {
    try {
      const d = await apiJson<{ salons: OwnerSalon[] }>('/api/gym/owner', { headers: authHeaders(token) })
      setSalons(d.salons)
    } catch {
      setSalons([])
    }
  }, [token])
  useEffect(() => { load() }, [load])
  return { salons, reload: load }
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[var(--muted)]">{label}</span>
      {children}
    </label>
  )
}

const inputCls = 'w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-[14px] text-[var(--ink)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)]'

// ---------- Salon məlumatı ----------
export function SalonInfoTab({ token }: { token: string }) {
  const { toast } = useToast()
  const { salons, reload } = useMySalons(token)
  const [form, setForm] = useState<{ name: string; address: string; city: string; workingHours: string; priceDaily: string; priceMonthly: string; priceYearly: string }>({ name: '', address: '', city: 'Bakı', workingHours: '', priceDaily: '', priceMonthly: '', priceYearly: '' })
  const [photos, setPhotos] = useState<string[]>([])
  const [doc, setDoc] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const docRef = useRef<HTMLInputElement>(null)

  const startEdit = (s: OwnerSalon) => {
    setEditId(s.id)
    setForm({ name: s.name, address: s.address, city: s.city, workingHours: s.workingHours, priceDaily: String(s.prices.daily || ''), priceMonthly: String(s.prices.monthly || ''), priceYearly: String(s.prices.yearly || '') })
    setPhotos(s.photos)
    setDoc(s.documentUrl)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const reset = () => {
    setEditId(null)
    setForm({ name: '', address: '', city: 'Bakı', workingHours: '', priceDaily: '', priceMonthly: '', priceYearly: '' })
    setPhotos([])
    setDoc('')
  }

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return
    try {
      const urls: string[] = []
      for (const f of Array.from(files).slice(0, 6 - photos.length)) urls.push(await fileToUploadDataUrl(f))
      setPhotos((p) => [...p, ...urls].slice(0, 6))
    } catch (e) {
      toast({ title: 'Şəkil yüklənmədi', description: (e as Error).message })
    }
  }

  const submit = async () => {
    if (!form.name.trim() || !form.address.trim()) {
      toast({ title: 'Salon adı və ünvan tələb olunur' })
      return
    }
    setBusy(true)
    try {
      const payload = {
        ...(editId ? { id: editId } : {}),
        name: form.name, address: form.address, city: form.city, workingHours: form.workingHours,
        priceDaily: Number(form.priceDaily) || 0, priceMonthly: Number(form.priceMonthly) || 0, priceYearly: Number(form.priceYearly) || 0,
        photos, ...(doc ? { document: doc } : {}),
      }
      if (editId) {
        await apiJson('/api/gym/owner', { method: 'PATCH', headers: authHeaders(token), body: JSON.stringify(payload) })
        toast({ title: 'Salon yeniləndi' })
      } else {
        await apiJson('/api/gym/owner', { method: 'POST', headers: authHeaders(token), body: JSON.stringify(payload) })
        toast({ title: 'Salon göndərildi', description: 'Baş admin onaylayandan sonra "Zallar"da görünəcək' })
      }
      reset()
      reload()
    } catch (e) {
      toast({ title: 'Xəta', description: (e as Error).message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="pl-card p-5 sm:p-6">
        <p className="pl-eyebrow"><i aria-hidden="true" />{editId ? 'Salonu redaktə et' : 'Yeni salon əlavə et'}</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label="Salon adı"><input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Məs. Titan Gym" /></Field>
          <Field label="Ünvan"><input className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Bakı, Nərimanov, ..." /></Field>
          <Field label="Şəhər"><input className={inputCls} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
          <Field label="Çalışma saatları"><input className={inputCls} value={form.workingHours} onChange={(e) => setForm({ ...form, workingHours: e.target.value })} placeholder="B.e.–Şən: 08:00–22:00" /></Field>
          <Field label="Günlük qiymət (₼)"><input className={inputCls} inputMode="decimal" value={form.priceDaily} onChange={(e) => setForm({ ...form, priceDaily: e.target.value })} placeholder="15" /></Field>
          <Field label="Aylıq qiymət (₼)"><input className={inputCls} inputMode="decimal" value={form.priceMonthly} onChange={(e) => setForm({ ...form, priceMonthly: e.target.value })} placeholder="80" /></Field>
          <Field label="İllik qiymət (₼)"><input className={inputCls} inputMode="decimal" value={form.priceYearly} onChange={(e) => setForm({ ...form, priceYearly: e.target.value })} placeholder="700" /></Field>
          <Field label="İşletme sənədi (şəkil/PDF)">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => docRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3.5 py-2 text-[13px] font-semibold hover:border-[var(--accent)]">
                <FileCheck2 className="size-3.5" aria-hidden="true" /> {doc ? 'Dəyiş' : 'Yüklə'}
              </button>
              {doc && <span className="truncate text-[12px] text-[var(--good)]">✓ sənəd əlavə edilib</span>}
              <input ref={docRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                try { setDoc(await fileToUploadDataUrl(f)) } catch (err) { toast({ title: 'Sənəd yüklənmədi', description: (err as Error).message }) }
              }} />
            </div>
          </Field>
        </div>

        <div className="mt-3">
          <p className="mb-1.5 text-[12px] font-semibold uppercase tracking-wide text-[var(--muted)]">Salon şəkilləri ({photos.length}/6)</p>
          <div className="flex flex-wrap items-center gap-2">
            {photos.map((p, i) => (
              <span key={i} className="relative size-16 overflow-hidden rounded-[10px] border border-[var(--line)]">
                <img src={p} alt="" className="h-full w-full object-cover" />
                <button type="button" aria-label="Şəkli sil" onClick={() => setPhotos(photos.filter((_, x) => x !== i))} className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white">
                  <Trash2 className="size-3" aria-hidden="true" />
                </button>
              </span>
            ))}
            {photos.length < 6 && (
              <button type="button" onClick={() => fileRef.current?.click()} className="flex size-16 items-center justify-center rounded-[10px] border border-dashed border-[var(--line-strong)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent-text)]">
                <ImagePlus className="size-5" aria-hidden="true" />
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => addPhotos(e.target.files)} />
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button type="button" disabled={busy} onClick={submit} className="inline-flex items-center gap-2 rounded-full bg-[var(--deep)] px-5 py-2.5 text-[14px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90 disabled:opacity-50">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
            {editId ? 'Yadda saxla' : 'Salonu göndər (onaya)'}
          </button>
          {editId && <button type="button" onClick={reset} className="rounded-full border border-[var(--line-strong)] px-4 py-2.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]">Ləğv et</button>}
        </div>
      </div>

      {salons === null ? (
        <div className="pl-card flex items-center justify-center gap-2 p-8 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" /> Yüklənir...</div>
      ) : salons.length === 0 ? (
        <p className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">Hələ salonunuz yoxdur — yuxarıdakı formadan əlavə edin.</p>
      ) : salons.map((s) => (
        <div key={s.id} className="pl-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[16px] font-semibold text-[var(--ink)]"><Building2 className="mr-1 inline size-4" aria-hidden="true" />{s.name}</h3>
                <span className={cn('rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold', STATUS_TONE[s.status])}>{STATUS_LABEL[s.status]}</span>
              </div>
              <p className="mt-1 text-[13px] text-[var(--muted)]">{s.address} · {s.city}{s.workingHours ? ` · ${s.workingHours}` : ''}</p>
              {s.status === 'rejected' && s.rejectReason && <p className="mt-1 text-[12.5px] text-[var(--alert)]">Səbəb: {s.rejectReason}</p>}
              <p className="mt-2 text-[13px] font-semibold text-[var(--ink)]">
                Günlük {s.prices.daily} ₼ · Aylıq {s.prices.monthly} ₼ · İllik {s.prices.yearly} ₼
              </p>
              <p className="mt-1.5 text-[12.5px] text-[var(--muted)]">{s.equipment.length} ekipman · {s.trainers.length} antrenor</p>
            </div>
            <button type="button" onClick={() => startEdit(s)} className="rounded-full border border-[var(--line-strong)] px-4 py-1.5 text-[13px] font-semibold hover:border-[var(--accent)]">Redaktə</button>
          </div>
        </div>
      ))}
    </div>
  )
}

// ---------- Ekipmanlar ----------
export function EquipmentTab({ token }: { token: string }) {
  const { toast } = useToast()
  const { salons, reload } = useMySalons(token)
  const [salonId, setSalonId] = useState('')
  const [name, setName] = useState('')
  const [qty, setQty] = useState('1')
  const [busy, setBusy] = useState(false)

  const salon = salons?.find((s) => s.id === salonId) ?? salons?.[0]
  useEffect(() => { if (salons?.length && !salonId) setSalonId(salons[0].id) }, [salons, salonId])

  const add = async () => {
    if (!salon || !name.trim()) { toast({ title: 'Ekipman adı tələb olunur' }); return }
    setBusy(true)
    try {
      await apiJson('/api/gym/owner/equipment', { method: 'POST', headers: authHeaders(token), body: JSON.stringify({ salonId: salon.id, name, qty: Number(qty) || 1 }) })
      setName(''); setQty('1'); reload()
      toast({ title: 'Ekipman əlavə edildi' })
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) } finally { setBusy(false) }
  }

  const patch = async (id: string, data: Record<string, unknown>) => {
    try { await apiJson('/api/gym/owner/equipment', { method: 'PATCH', headers: authHeaders(token), body: JSON.stringify({ id, ...data }) }); reload() } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) }
  }
  const del = async (id: string) => {
    try { await apiJson(`/api/gym/owner/equipment?id=${id}`, { method: 'DELETE', headers: authHeaders(token) }); reload() } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) }
  }

  if (!salons) return <div className="pl-card flex items-center justify-center gap-2 p-8 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" /> Yüklənir...</div>
  if (salons.length === 0) return <p className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">Əvvəlcə "Salonum" bölməsində salon əlavə edin.</p>

  return (
    <div className="space-y-4">
      <div className="pl-card p-5">
        <p className="pl-eyebrow"><i aria-hidden="true" />Ekipman əlavə et</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]">
          <select className={inputCls} value={salonId} onChange={(e) => setSalonId(e.target.value)} aria-label="Salon">
            {salons.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input className={inputCls} placeholder="Ekipman adı (məs. Treadmill)" value={name} onChange={(e) => setName(e.target.value)} />
          <input className={`${inputCls} sm:w-28`} inputMode="numeric" placeholder="Say" value={qty} onChange={(e) => setQty(e.target.value)} aria-label="Sayı" />
          <button type="button" disabled={busy} onClick={add} className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--deep)] px-4 py-2.5 text-[14px] font-semibold text-[var(--deep-ink)] hover:opacity-90 disabled:opacity-50">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />} Əlavə
          </button>
        </div>
      </div>

      {salon && (
        <div className="pl-card divide-y divide-[var(--line)]">
          {salon.equipment.length === 0 ? (
            <p className="p-6 text-center text-[14px] text-[var(--muted)]">Bu salonda hələ ekipman yoxdur.</p>
          ) : salon.equipment.map((eq) => (
            <div key={eq.id} className="flex items-center gap-3 p-4">
              <Dumbbell className="size-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
              <input
                className="min-w-0 flex-1 rounded-[10px] border border-transparent bg-transparent px-2 py-1 text-[14.5px] font-semibold text-[var(--ink)] hover:border-[var(--line)] focus:border-[var(--accent)] focus:outline-none"
                defaultValue={eq.name}
                onBlur={(e) => { if (e.target.value.trim() !== eq.name) patch(eq.id, { name: e.target.value.trim() }) }}
                aria-label="Ekipman adı"
              />
              <input
                className="w-16 rounded-[10px] border border-transparent bg-[var(--tint)] px-2 py-1 text-center text-[13.5px] font-semibold text-[var(--ink)] hover:border-[var(--line)] focus:border-[var(--accent)] focus:outline-none"
                defaultValue={eq.qty}
                inputMode="numeric"
                onBlur={(e) => { const n = Number(e.target.value); if (n > 0 && n !== eq.qty) patch(eq.id, { qty: n }) }}
                aria-label="Sayı"
              />
              <span className="text-[12px] text-[var(--muted)]">ədəd</span>
              <button type="button" onClick={() => del(eq.id)} aria-label="Sil" className="rounded-full p-1.5 text-[var(--muted)] hover:text-[var(--alert)]"><Trash2 className="size-4" aria-hidden="true" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ---------- Antrenörler ----------
export function TrainersTab({ token }: { token: string }) {
  const { toast } = useToast()
  const { salons, reload } = useMySalons(token)
  const [salonId, setSalonId] = useState('')
  const [name, setName] = useState('')
  const [specialty, setSpecialty] = useState('')
  const [info, setInfo] = useState('')
  const [cert, setCert] = useState('')
  const [busy, setBusy] = useState(false)
  const certRef = useRef<HTMLInputElement>(null)

  const salon = salons?.find((s) => s.id === salonId) ?? salons?.[0]
  useEffect(() => { if (salons?.length && !salonId) setSalonId(salons[0].id) }, [salons, salonId])

  const add = async () => {
    if (!salon || !name.trim()) { toast({ title: 'Antrenor adı tələb olunur' }); return }
    setBusy(true)
    try {
      await apiJson('/api/gym/owner/trainers', { method: 'POST', headers: authHeaders(token), body: JSON.stringify({ salonId: salon.id, name, specialty, info, certificateUrl: cert }) })
      setName(''); setSpecialty(''); setInfo(''); setCert('')
      reload()
      toast({ title: 'Antrenor əlavə edildi', description: 'Onaysız antrenor saytda görünməz — sertifikatı yoxlayıb onaylayın' })
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) } finally { setBusy(false) }
  }

  const approve = async (id: string, approved: boolean) => {
    try { await apiJson('/api/gym/owner/trainers', { method: 'PATCH', headers: authHeaders(token), body: JSON.stringify({ id, approved }) }); reload() } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) }
  }
  const del = async (id: string) => {
    try { await apiJson(`/api/gym/owner/trainers?id=${id}`, { method: 'DELETE', headers: authHeaders(token) }); reload() } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) }
  }

  if (!salons) return <div className="pl-card flex items-center justify-center gap-2 p-8 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" /> Yüklənir...</div>
  if (salons.length === 0) return <p className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">Əvvəlcə "Salonum" bölməsində salon əlavə edin.</p>

  return (
    <div className="space-y-4">
      <div className="pl-card p-5">
        <p className="pl-eyebrow"><i aria-hidden="true" />Antrenor əlavə et</p>
        <p className="mt-1 text-[12.5px] text-[var(--muted)]">Antrenorların ayrı girişi yoxdur — məlumatları siz idarə edirsiniz. Sertifikat əlavə edib yoxladıqdan sonra "Onayla" düyməsi ilə saytda görünür.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <select className={inputCls} value={salonId} onChange={(e) => setSalonId(e.target.value)} aria-label="Salon">
            {salons.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input className={inputCls} placeholder="Ad, Soyad" value={name} onChange={(e) => setName(e.target.value)} />
          <input className={inputCls} placeholder="İxtisas (məs. Fitnes, Boks, Yoga)" value={specialty} onChange={(e) => setSpecialty(e.target.value)} />
          <input className={inputCls} placeholder="Qısa məlumat / təcrübə" value={info} onChange={(e) => setInfo(e.target.value)} />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => certRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3.5 py-2 text-[13px] font-semibold hover:border-[var(--accent)]">
            <FileCheck2 className="size-3.5" aria-hidden="true" /> {cert ? 'Sertifikat əlavə edilib ✓' : 'Sertifikat yüklə'}
          </button>
          <button type="button" disabled={busy} onClick={add} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-4 py-2 text-[14px] font-semibold text-[var(--deep-ink)] hover:opacity-90 disabled:opacity-50">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />} Əlavə et
          </button>
          <input ref={certRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={async (e) => {
            const f = e.target.files?.[0]
            if (!f) return
            try { setCert(await fileToUploadDataUrl(f)) } catch (err) { toast({ title: 'Yüklənmədi', description: (err as Error).message }) }
          }} />
        </div>
      </div>

      {salon && (
        <div className="pl-card divide-y divide-[var(--line)]">
          {salon.trainers.length === 0 ? (
            <p className="p-6 text-center text-[14px] text-[var(--muted)]">Bu salonda hələ antrenor yoxdur.</p>
          ) : salon.trainers.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center gap-3 p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--deep)] text-[13px] font-bold text-[var(--deep-ink)]" aria-hidden="true">
                {t.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-[14.5px] font-semibold text-[var(--ink)]">
                  <UserRound className="size-3.5 shrink-0" aria-hidden="true" /> {t.name}
                  {t.approved ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--good)]/40 bg-[var(--good)]/10 px-2 py-0.5 text-[11px] font-semibold text-[var(--good)]"><UserCheck className="size-3" aria-hidden="true" /> Onaylı</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--line-strong)] px-2 py-0.5 text-[11px] font-semibold text-[var(--muted)]"><UserX className="size-3" aria-hidden="true" /> Onaysız — saytda görünmür</span>
                  )}
                </p>
                <p className="mt-0.5 truncate text-[12.5px] text-[var(--muted)]">{[t.specialty, t.info].filter(Boolean).join(' · ') || '—'}</p>
              </div>
              {t.certificateUrl && (
                <a href={t.certificateUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--accent-text)] underline">
                  <BadgeCheck className="size-3.5" aria-hidden="true" /> Sertifikatı gör
                </a>
              )}
              {!t.approved ? (
                <button type="button" onClick={() => approve(t.id, true)} className="rounded-full bg-[var(--good)]/12 px-3.5 py-1.5 text-[12.5px] font-semibold text-[var(--good)] hover:bg-[var(--good)]/20">Onayla</button>
              ) : (
                <button type="button" onClick={() => approve(t.id, false)} className="rounded-full border border-[var(--line-strong)] px-3.5 py-1.5 text-[12.5px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]">Onayı geri al</button>
              )}
              <button type="button" onClick={() => del(t.id)} aria-label="Sil" className="rounded-full p-1.5 text-[var(--muted)] hover:text-[var(--alert)]"><Trash2 className="size-4" aria-hidden="true" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
