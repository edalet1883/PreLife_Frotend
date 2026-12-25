'use client'

// Öz İşim — MARKET tabları (bölmə 5: satıcı VƏ salon sahibi üçün ortaq).
//   • MyProductsTab  — məhsullarım: ad, şəkil, qiymət, stok (əlavə/redaktə/sil/deaktiv).
//   • SellerOrdersTab — ödənilmiş sifarişlər: qəbul et → göndər → (alıcı təsdiqi);
//                      ləğv et (iade + stok geri).
//   • SalesStatsTab   — satış, komissiya (5%), alacaq hesabatı.
import { useCallback, useEffect, useRef, useState } from 'react'
import { BadgeCheck, CreditCard, ImagePlus, Loader2, Package, Plus, Trash2, TrendingUp, Truck, XCircle } from 'lucide-react'
import { apiJson, authHeaders, fileToUploadDataUrl } from '@/lib/client-upload'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

const inputCls = 'w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-[14px] text-[var(--ink)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)]'

export const ORDER_STATUS_LABEL: Record<string, string> = {
  yeni: 'Yeni (ödənilib)', qebul: 'Qəbul edilib', gonderildi: 'Göndərilib', catdirildi: 'Teslim edilib', legv: 'Ləğv edilib',
}
export const ORDER_STATUS_TONE: Record<string, string> = {
  yeni: 'border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]',
  qebul: 'border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent-text)]',
  gonderildi: 'border-[var(--deep)]/40 bg-[var(--deep)]/10 text-[var(--deep)]',
  catdirildi: 'border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]',
  legv: 'border-[var(--alert)]/40 bg-[var(--alert)]/10 text-[var(--alert)]',
}

interface MyProduct { id: string; name: string; description: string; photo: string; price: number; stock: number; active: boolean }

// ---------- Məhsullarım ----------
export function MyProductsTab({ token }: { token: string }) {
  const { toast } = useToast()
  const [products, setProducts] = useState<MyProduct[] | null>(null)
  const [form, setForm] = useState({ name: '', price: '', stock: '', description: '' })
  const [photo, setPhoto] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    try {
      // öz məhsullarım — GET /api/shop/products?q= bütün aktivləri verir; satıcının
      // özünü filterləyirik. Sadə üsul: /api/shop/sales GET-dən yox — ayrıca gəlir.
      // Satıcı öz məhsullarını görə bilmək üçün /api/shop/products?mine=1 istifadə edirik.
      const d = await apiJson<{ products: MyProduct[] }>('/api/shop/products?mine=1', { headers: authHeaders(token) })
      setProducts(d.products)
    } catch { setProducts([]) }
  }, [token])
  useEffect(() => { load() }, [load])

  const reset = () => { setEditId(null); setForm({ name: '', price: '', stock: '', description: '' }); setPhoto('') }

  const startEdit = (p: MyProduct) => {
    setEditId(p.id)
    setForm({ name: p.name, price: String(p.price), stock: String(p.stock), description: p.description })
    setPhoto(p.photo)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submit = async () => {
    if (!form.name.trim() || !(Number(form.price) > 0)) { toast({ title: 'Ad və düzgün qiymət tələb olunur' }); return }
    setBusy(true)
    try {
      const payload = { ...(editId ? { id: editId } : {}), name: form.name, price: Number(form.price), stock: Number(form.stock) || 0, description: form.description, photo }
      if (editId) {
        await apiJson('/api/shop/products', { method: 'PATCH', headers: authHeaders(token), body: JSON.stringify(payload) })
        toast({ title: 'Məhsul yeniləndi' })
      } else {
        await apiJson('/api/shop/products', { method: 'POST', headers: authHeaders(token), body: JSON.stringify(payload) })
        toast({ title: 'Məhsul əlavə edildi' })
      }
      reset(); load()
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) } finally { setBusy(false) }
  }

  const del = async (id: string) => {
    try {
      const d = await apiJson<{ deactivated?: boolean }>(`/api/shop/products?id=${id}`, { method: 'DELETE', headers: authHeaders(token) })
      toast({ title: d.deactivated ? 'Məhsul sifarişi olduğundan deaktiv edildi' : 'Məhsul silindi' })
      load()
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) }
  }

  return (
    <div className="space-y-4">
      <div className="pl-card p-5 sm:p-6">
        <p className="pl-eyebrow"><i aria-hidden="true" />{editId ? 'Məhsulu redaktə et' : 'Yeni məhsul'}</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className={inputCls} placeholder="Məhsul adı" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={inputCls} placeholder="Qiymət (₼)" inputMode="decimal" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <input className={inputCls} placeholder="Stok (ədəd)" inputMode="numeric" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          <input className={inputCls} placeholder="Qısa açıqlama" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3.5 py-2 text-[13px] font-semibold hover:border-[var(--accent)]">
            <ImagePlus className="size-3.5" aria-hidden="true" /> {photo ? 'Şəkil əlavə edilib ✓' : 'Şəkil yüklə'}
          </button>
          {photo && <img src={photo} alt="" className="size-10 rounded-lg border border-[var(--line)] object-cover" />}
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={async (e) => {
            const f = e.target.files?.[0]
            if (!f) return
            try { setPhoto(await fileToUploadDataUrl(f)) } catch (err) { toast({ title: 'Yüklənmədi', description: (err as Error).message }) }
          }} />
          <button type="button" disabled={busy} onClick={submit} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-4 py-2 text-[14px] font-semibold text-[var(--deep-ink)] hover:opacity-90 disabled:opacity-50">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />} {editId ? 'Yadda saxla' : 'Əlavə et'}
          </button>
          {editId && <button type="button" onClick={reset} className="rounded-full border border-[var(--line-strong)] px-3.5 py-2 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]">Ləğv et</button>}
        </div>
      </div>

      {products === null ? (
        <div className="pl-card flex items-center justify-center gap-2 p-8 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" /> Yüklənir...</div>
      ) : products.length === 0 ? (
        <p className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">Hələ məhsulunuz yoxdur.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <div key={p.id} className="pl-card overflow-hidden">
              <div className="relative aspect-[16/10] bg-[var(--tint)]">
                {p.photo ? <img src={p.photo} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <span className="absolute inset-0 flex items-center justify-center text-[var(--muted)]"><Package className="size-8" aria-hidden="true" /></span>}
                <span className={cn('absolute left-2 top-2 rounded-full px-2 py-0.5 text-[11px] font-bold', p.stock === 0 ? 'bg-[var(--alert)]/90 text-white' : 'bg-[var(--surface)]/90 text-[var(--ink)]')}>
                  Stok: {p.stock}
                </span>
                {!p.active && <span className="absolute right-2 top-2 rounded-full bg-[var(--alert)]/90 px-2 py-0.5 text-[11px] font-bold text-white">Deaktiv</span>}
              </div>
              <div className="p-4">
                <p className="truncate text-[15px] font-semibold text-[var(--ink)]">{p.name}</p>
                <p className="mt-0.5 text-[14px] font-bold text-[var(--accent-text)]">{p.price} ₼</p>
                <div className="mt-3 flex gap-1.5">
                  <button type="button" onClick={() => startEdit(p)} className="flex-1 rounded-full border border-[var(--line-strong)] px-3 py-1.5 text-[12.5px] font-semibold hover:border-[var(--accent)]">Redaktə</button>
                  <button type="button" onClick={() => del(p.id)} aria-label="Sil" className="rounded-full p-1.5 text-[var(--muted)] hover:text-[var(--alert)]"><Trash2 className="size-4" aria-hidden="true" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ---------- Satıcı sifarişləri ----------
export interface SellerOrder {
  id: string; product: { id: string; name: string; photo: string; price: number }
  buyer: { id: string; name: string; email: string }; qty: number; total: number
  commission: number; payout: number; status: string; address: string; phone: string; createdAt: string
}

export function SellerOrdersTab({ token, onChanged }: { token: string; onChanged?: () => void }) {
  const { toast } = useToast()
  const [orders, setOrders] = useState<SellerOrder[] | null>(null)
  const [busyId, setBusyId] = useState('')

  const load = useCallback(async () => {
    try {
      const d = await apiJson<{ orders: SellerOrder[] }>('/api/shop/sales', { headers: authHeaders(token) })
      setOrders(d.orders)
    } catch { setOrders([]) }
  }, [token])
  useEffect(() => { load() }, [load])

  const act = async (id: string, action: string) => {
    setBusyId(id)
    try {
      await apiJson('/api/shop/sales', { method: 'PATCH', headers: authHeaders(token), body: JSON.stringify({ id, action }) })
      toast({ title: action === 'accept' ? 'Sifariş qəbul edildi' : action === 'ship' ? 'Sifariş göndərildi' : 'Sifariş ləğv edildi — ödəniş alıcıya qaytarıldı' })
      load(); onChanged?.()
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) } finally { setBusyId('') }
  }

  if (!orders) return <div className="pl-card flex items-center justify-center gap-2 p-8 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" /> Yüklənir...</div>
  if (orders.length === 0) return (
    <div className="pl-card p-6 text-center">
      <p className="text-[14px] text-[var(--muted)]">Hələ ödənilmiş sifariş yoxdur.</p>
      <p className="mt-1 text-[12.5px] text-[var(--muted)]">Ödənişi tamamlanmamış sifarişlər sizə göstərilmir — alıcı ödəyəndə avtomatik düşür.</p>
    </div>
  )

  return (
    <div className="space-y-3">
      {orders.map((o) => (
        <div key={o.id} className="pl-card flex flex-wrap items-center gap-4 p-4">
          {o.product.photo ? <img src={o.product.photo} alt="" className="size-14 shrink-0 rounded-[12px] border border-[var(--line)] object-cover" /> : <span className="flex size-14 shrink-0 items-center justify-center rounded-[12px] bg-[var(--tint)] text-[var(--muted)]"><Package className="size-6" aria-hidden="true" /></span>}
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-[var(--ink)]">
              {o.product.name} <span className="text-[13px] font-normal text-[var(--muted)]">× {o.qty}</span>
              <span className={cn('rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold', ORDER_STATUS_TONE[o.status])}>{ORDER_STATUS_LABEL[o.status]}</span>
            </p>
            <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">Alıcı: {o.buyer.name} · {o.phone} · {new Date(o.createdAt).toLocaleDateString('az')}</p>
            <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">{o.address}</p>
          </div>
          <div className="text-right">
            <p className="text-[15px] font-bold text-[var(--ink)]">{o.total} ₼</p>
            <p className="text-[12px] text-[var(--muted)]">komissiya −{o.commission} ₼ → <span className="font-semibold text-[var(--good)]">alacaq {o.payout} ₼</span></p>
          </div>
          {o.status === 'yeni' && (
            <div className="flex gap-1.5">
              <button type="button" disabled={busyId === o.id} onClick={() => act(o.id, 'accept')} className="rounded-full bg-[var(--good)]/12 px-3.5 py-1.5 text-[12.5px] font-semibold text-[var(--good)] hover:bg-[var(--good)]/20 disabled:opacity-50"><BadgeCheck className="mr-1 inline size-3.5" aria-hidden="true" />Qəbul et</button>
              <button type="button" disabled={busyId === o.id} onClick={() => act(o.id, 'cancel')} className="rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-[var(--alert)] hover:bg-[var(--alert)]/10"><XCircle className="mr-1 inline size-3.5" aria-hidden="true" />Ləğv</button>
            </div>
          )}
          {o.status === 'qebul' && (
            <div className="flex gap-1.5">
              <button type="button" disabled={busyId === o.id} onClick={() => act(o.id, 'ship')} className="rounded-full bg-[var(--deep)] px-3.5 py-1.5 text-[12.5px] font-semibold text-[var(--deep-ink)] hover:opacity-90 disabled:opacity-50"><Truck className="mr-1 inline size-3.5" aria-hidden="true" />Göndər</button>
              <button type="button" disabled={busyId === o.id} onClick={() => act(o.id, 'cancel')} className="rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-[var(--alert)] hover:bg-[var(--alert)]/10">Ləğv</button>
            </div>
          )}
          {o.status === 'gonderildi' && <p className="text-[12px] text-[var(--muted)]">Yoldadır — alıcı təhvil alınca təsdiq edəcək</p>}
        </div>
      ))}
    </div>
  )
}

// ---------- Satış hesabatı ----------
export function SalesStatsTab({ token }: { token: string }) {
  const [stats, setStats] = useState<{ totalSales: number; commission: number; payout: number; doneSales: number; count: number; rate: number } | null>(null)
  useEffect(() => {
    apiJson<{ stats: typeof stats }>('/api/shop/sales', { headers: authHeaders(token) })
      .then((d) => setStats(d.stats))
      .catch(() => setStats(null))
  }, [token])

  if (!stats) return <div className="pl-card flex items-center justify-center gap-2 p-8 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" /> Yüklənir...</div>

  const cards = [
    { label: 'Cəmi satış', value: `${stats.totalSales} ₼`, hint: `${stats.count} ödənilmiş sifariş (ləğvsiz)`, tone: 'text-[var(--ink)]' },
    { label: `Komissiya (${Math.round(stats.rate * 100)}%)`, value: `−${stats.commission} ₼`, hint: 'Platform komissiyası', tone: 'text-[var(--alert)]' },
    { label: 'Alacağınız', value: `${stats.payout} ₼`, hint: 'Satış − komissiya', tone: 'text-[var(--good)]' },
    { label: 'Tamamlanmış', value: `${stats.doneSales} ₼`, hint: 'Teslim edilmiş sifarişlər', tone: 'text-[var(--ink)]' },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="pl-card p-5">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--muted)]">{c.label}</p>
            <p className={cn('mt-1.5 text-[22px] font-bold', c.tone)}>{c.value}</p>
            <p className="mt-1 text-[12px] text-[var(--muted)]">{c.hint}</p>
          </div>
        ))}
      </div>
      <div className="pl-card flex items-start gap-3 p-5">
        <TrendingUp className="mt-0.5 size-5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
        <p className="text-[13.5px] leading-relaxed text-[var(--muted)]">
          Komissiya platforma üçün sifarişin ümumi məbləğindən hesablanır. Ödənilməmiş sifarişlər bu hesabata DAXİL EDİLMİR —
          yalnız ödəniş tamamlanan sifarişlər satışınız sayılır. Ləğv ediləndə pul alıcıya qaytarılır, stok bərpa olunur
          və məbləğ hesabatdan çıxılır.
        </p>
      </div>
      <div className="pl-card flex items-start gap-3 p-5">
        <CreditCard className="mt-0.5 size-5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
        <p className="text-[13.5px] leading-relaxed text-[var(--muted)]">
          Ödənişlər hazırda <b>DEMO provayder</b> ilə qəbul olunur (test kartı: 4242 4242 4242 4242). Kart məlumatı
          heç yerdə saxlanmır. Real ödəniş provayderi seçiləndən sonra sifariş axını dəyişməz qalacaq.
        </p>
      </div>
    </div>
  )
}
