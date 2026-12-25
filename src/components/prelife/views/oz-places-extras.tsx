'use client'

// Öz İşim — OXU MƏKÂNI SAHİBİ paneli (bölmə 8).
// Məkan: ad, ünvan, şəhər, rayon, çalışma saatları, fotoğraflar, harita,
// imkânlar (sessiz alan, Wi-Fi, priz, çay-kahve), ücretsiz/ücretli, telefon, sosial media.
// Baş admin onaylamadan məkan ictimai siyahıda görünməz. Rezervasyon yoxdur.
import { useCallback, useEffect, useRef, useState } from 'react'
import { FileCheck2, ImagePlus, Loader2, MapPin, Plus, Trash2 } from 'lucide-react'
import { apiJson, authHeaders, fileToUploadDataUrl } from '@/lib/client-upload'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

const inputCls = 'w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-[14px] text-[var(--ink)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)]'

export const AMENITY_OPTIONS = [
  { id: 'sessiz-alan', label: 'Sessiz alan' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'priz', label: 'Priz' },
  { id: 'cay-kahve', label: 'Çay-kahve' },
]

const STATUS_LABEL: Record<string, string> = { pending: 'Onay gözləyir', approved: 'Təsdiqlənib ✓', rejected: 'Rədd edilib' }
const STATUS_TONE: Record<string, string> = {
  pending: 'border-[var(--line-strong)] text-[var(--muted)]',
  approved: 'border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]',
  rejected: 'border-[var(--alert)]/40 bg-[var(--alert)]/10 text-[var(--alert)]',
}

interface MyPlace {
  id: string; name: string; address: string; city: string; district: string; workingHours: string
  photos: string[]; mapUrl: string; amenities: string[]; entryType: string; entryPrice: number
  phone: string; social: string; status: string; rejectReason: string
}

export function MyPlacesTab({ token }: { token: string }) {
  const { toast } = useToast()
  const [places, setPlaces] = useState<MyPlace[] | null>(null)
  const [editId, setEditId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({ name: '', address: '', city: '', district: '', workingHours: '', mapUrl: '', entryType: 'pulsuz', entryPrice: '', phone: '', social: '' })
  const [photos, setPhotos] = useState<string[]>([])
  const [amenities, setAmenities] = useState<string[]>([])
  const fileRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    try {
      const d = await apiJson<{ places: MyPlace[] }>('/api/places/owner', { headers: authHeaders(token) })
      setPlaces(d.places)
    } catch { setPlaces([]) }
  }, [token])
  useEffect(() => { load() }, [load])

  const reset = () => { setEditId(null); setForm({ name: '', address: '', city: '', district: '', workingHours: '', mapUrl: '', entryType: 'pulsuz', entryPrice: '', phone: '', social: '' }); setPhotos([]); setAmenities([]) }

  const startEdit = (p: MyPlace) => {
    setEditId(p.id)
    setForm({ name: p.name, address: p.address, city: p.city, district: p.district, workingHours: p.workingHours, mapUrl: p.mapUrl, entryType: p.entryType, entryPrice: String(p.entryPrice || ''), phone: p.phone, social: p.social })
    setPhotos(p.photos); setAmenities(p.amenities)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submit = async () => {
    if (!form.name.trim() || !form.address.trim() || !form.city.trim() || !form.district.trim()) {
      toast({ title: 'Ad, ünvan, şəhər və rayon tələb olunur' })
      return
    }
    setBusy(true)
    try {
      const payload = { ...(editId ? { id: editId } : {}), ...form, entryPrice: Number(form.entryPrice) || 0, photos, amenities }
      if (editId) {
        await apiJson('/api/places/owner', { method: 'PATCH', headers: authHeaders(token), body: JSON.stringify(payload) })
        toast({ title: 'Məkan yeniləndi' })
      } else {
        await apiJson('/api/places/owner', { method: 'POST', headers: authHeaders(token), body: JSON.stringify(payload) })
        toast({ title: 'Məkan göndərildi', description: 'Baş admin onaylayandan sonra "Oxu məkanları" bölməsində görünəcək' })
      }
      reset(); load()
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) } finally { setBusy(false) }
  }

  const del = async (id: string) => {
    try { await apiJson(`/api/places/owner?id=${id}`, { method: 'DELETE', headers: authHeaders(token) }); toast({ title: 'Məkan silindi' }); load() } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) }
  }

  return (
    <div className="space-y-4">
      <div className="pl-card p-5 sm:p-6">
        <p className="pl-eyebrow"><i aria-hidden="true" />{editId ? 'Məkanı redaktə et' : 'Yeni oxu məkanı əlavə et'}</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className={inputCls} placeholder="Məkan adı (məs. Səhifə Kafe-Kitab)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={inputCls} placeholder="Ünvan" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <input className={inputCls} placeholder="Şəhər (məs. Bakı)" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <input className={inputCls} placeholder="Rayon (məs. Nəsimi)" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} />
          <input className={inputCls} placeholder="Çalışma saatları" value={form.workingHours} onChange={(e) => setForm({ ...form, workingHours: e.target.value })} />
          <input className={inputCls} placeholder="Xəritə linki (Google Maps https://...)" value={form.mapUrl} onChange={(e) => setForm({ ...form, mapUrl: e.target.value })} />
          <input className={inputCls} placeholder="Telefon" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input className={inputCls} placeholder="Sosial media linki" value={form.social} onChange={(e) => setForm({ ...form, social: e.target.value })} />
          <label className="flex items-center gap-3 text-[14px] font-semibold text-[var(--ink)]">
            Giriş:
            <select className={inputCls} value={form.entryType} onChange={(e) => setForm({ ...form, entryType: e.target.value })} aria-label="Giriş növü">
              <option value="pulsuz">Ödənişsiz</option>
              <option value="pultli">Ödənişli</option>
            </select>
          </label>
          {form.entryType === 'pultli' && (
            <input className={inputCls} placeholder="Giriş qiyməti (₼)" inputMode="decimal" value={form.entryPrice} onChange={(e) => setForm({ ...form, entryPrice: e.target.value })} />
          )}
        </div>

        <div className="mt-3">
          <p className="mb-1.5 text-[12px] font-semibold uppercase tracking-wide text-[var(--muted)]">İmkânlar</p>
          <div className="flex flex-wrap gap-1.5">
            {AMENITY_OPTIONS.map((a) => (
              <button key={a.id} type="button" data-active={amenities.includes(a.id)} onClick={() => setAmenities((s) => (s.includes(a.id) ? s.filter((x) => x !== a.id) : [...s, a.id]))} className="filter">
                {a.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3">
          <p className="mb-1.5 text-[12px] font-semibold uppercase tracking-wide text-[var(--muted)]">Fotoğraflar ({photos.length}/10)</p>
          <div className="flex flex-wrap items-center gap-2">
            {photos.map((p, i) => (
              <span key={i} className="relative size-16 overflow-hidden rounded-[10px] border border-[var(--line)]">
                <img src={p} alt="" className="h-full w-full object-cover" />
                <button type="button" aria-label="Sil" onClick={() => setPhotos(photos.filter((_, x) => x !== i))} className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white"><Trash2 className="size-3" aria-hidden="true" /></button>
              </span>
            ))}
            <button type="button" onClick={() => fileRef.current?.click()} className="flex size-16 items-center justify-center rounded-[10px] border border-dashed border-[var(--line-strong)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent-text)]">
              <ImagePlus className="size-5" aria-hidden="true" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={async (e) => {
              const fs = e.target.files
              if (!fs?.length) return
              try {
                const urls: string[] = []
                for (const f of Array.from(fs).slice(0, 10 - photos.length)) urls.push(await fileToUploadDataUrl(f))
                setPhotos((p) => [...p, ...urls].slice(0, 10))
              } catch (err) { toast({ title: 'Şəkil yüklənmədi', description: (err as Error).message }) }
            }} />
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button type="button" disabled={busy} onClick={submit} className="inline-flex items-center gap-2 rounded-full bg-[var(--deep)] px-5 py-2.5 text-[14px] font-semibold text-[var(--deep-ink)] hover:opacity-90 disabled:opacity-50">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />} {editId ? 'Yadda saxla' : 'Məkanı göndər (onaya)'}
          </button>
          {editId && <button type="button" onClick={reset} className="rounded-full border border-[var(--line-strong)] px-4 py-2.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]">Ləğv et</button>}
        </div>
      </div>

      {places === null ? (
        <div className="pl-card flex items-center justify-center gap-2 p-8 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" /> Yüklənir...</div>
      ) : places.length === 0 ? (
        <p className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">Hələ məkanınız yoxdur — yuxarıdakı formadan əlavə edin.</p>
      ) : places.map((p) => (
        <div key={p.id} className="pl-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[16px] font-semibold text-[var(--ink)]"><MapPin className="mr-1 inline size-4" aria-hidden="true" />{p.name}</h3>
                <span className={cn('rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold', STATUS_TONE[p.status])}>{STATUS_LABEL[p.status]}</span>
                <span className="tag">{p.entryType === 'pulsuz' ? 'Ödənişsiz' : `Ödənişli · ${p.entryPrice} ₼`}</span>
              </div>
              <p className="mt-1 text-[13px] text-[var(--muted)]">{p.address} · {p.city}, {p.district}{p.workingHours ? ` · ${p.workingHours}` : ''}</p>
              {p.status === 'rejected' && p.rejectReason && <p className="mt-1 text-[12.5px] text-[var(--alert)]">Səbəb: {p.rejectReason}</p>}
              <p className="mt-1.5 text-[12.5px] text-[var(--muted)]">
                İmkânlar: {p.amenities.length ? p.amenities.map((a) => AMENITY_OPTIONS.find((x) => x.id === a)?.label ?? a).join(', ') : '—'}
              </p>
            </div>
            <div className="flex gap-1.5">
              <button type="button" onClick={() => startEdit(p)} className="rounded-full border border-[var(--line-strong)] px-4 py-1.5 text-[13px] font-semibold hover:border-[var(--accent)]"><FileCheck2 className="mr-1 inline size-3.5" aria-hidden="true" />Redaktə</button>
              <button type="button" onClick={() => del(p.id)} aria-label="Sil" className="rounded-full p-1.5 text-[var(--muted)] hover:text-[var(--alert)]"><Trash2 className="size-4" aria-hidden="true" /></button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
