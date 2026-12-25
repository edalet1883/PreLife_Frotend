'use client'

// MARKET — ÜRÜN SATIŞI (bölmə 5, alıcı tərəfi).
// Məhsullar (satıcı + salon sahibi) → sifariş (adet, ünvan, telefon) → ödəniş:
//   • STRIPE rejimi (STRIPE_SECRET_KEY təyin olunanda) — kart Stripe-in təhlükəsiz
//     səhifəsində daxil edilir, bizim serverə kart məlumatı HEÇ GƏLMİR;
//     ödənişdən sonra istifadəçi sayta qayıdır və sifariş avtomatik təsdiqlənir.
//   • DEMO rejimi — test kartı ilə işləyir (kart məlumatı saxlanmır).
// Status izləmə: yeni → qebul → gonderildi → teslim; göndərilməmişdən əvvəl
// ləğv = iade (Stripe-də real refund). Ödənilməmiş sifariş satıcıya getmir.
// Stok 0 → sifariş alınmaz.
import { useCallback, useEffect, useState } from 'react'
import { Check, CreditCard, Loader2, Package, ShoppingBag, Truck, X, XCircle } from 'lucide-react'
import { ViewHeader, TipNote } from '@/components/prelife/view-shell'
import { usePreLife } from '@/lib/store'
import { apiJson, authHeaders } from '@/lib/client-upload'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

interface ShopProduct {
  id: string; name: string; description: string; photo: string
  price: number; stock: number; seller: string; sellerRole: string
}

interface MyOrder {
  id: string
  product: { id: string; name: string; photo: string; price: number }
  seller: string; qty: number; total: number; status: string; paid: boolean
  address: string; phone: string; createdAt: string
}

const STATUS_LABEL: Record<string, string> = {
  yeni: 'Yeni', qebul: 'Qəbul edilib', gonderildi: 'Göndərilib', catdirildi: 'Teslim edilib', legv: 'Ləğv edilib',
}
const STATUS_TONE: Record<string, string> = {
  yeni: 'border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]',
  qebul: 'border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent-text)]',
  gonderildi: 'border-[var(--deep)]/40 bg-[var(--deep)]/10 text-[var(--deep)]',
  catdirildi: 'border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]',
  legv: 'border-[var(--alert)]/40 bg-[var(--alert)]/10 text-[var(--alert)]',
}
const inputCls = 'w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-[14px] text-[var(--ink)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)]'

export default function MarketView() {
  const { toast } = useToast()
  const authUser = usePreLife((s) => s.authUser)
  const authToken = usePreLife((s) => s.authToken)
  const [tab, setTab] = useState<'shop' | 'orders'>('shop')
  const [products, setProducts] = useState<ShopProduct[] | null>(null)
  const [orders, setOrders] = useState<MyOrder[] | null>(null)
  const [q, setQ] = useState('')
  // Sifariş formu — "buying" məhsul məlumatı, "payOrderId" ödəniləcək sifariş id-si
  const [buying, setBuying] = useState<ShopProduct | null>(null)
  const [payOrderId, setPayOrderId] = useState<string | null>(null)
  const [qty, setQty] = useState('1')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [card, setCard] = useState('')
  const [exp, setExp] = useState('')
  const [cvc, setCvc] = useState('')
  const [step, setStep] = useState<'form' | 'pay'>('form')
  const [payMode, setPayMode] = useState<'stripe' | 'demo'>('demo')
  const [busy, setBusy] = useState(false)

  const loadProducts = useCallback(async () => {
    try {
      const d = await apiJson<{ products: ShopProduct[] }>(`/api/shop/products${q ? `?q=${encodeURIComponent(q)}` : ''}`)
      setProducts(d.products)
    } catch { setProducts([]) }
  }, [q])
  useEffect(() => { loadProducts() }, [loadProducts])

  const loadOrders = useCallback(async () => {
    if (!authToken) return
    try {
      const d = await apiJson<{ orders: MyOrder[]; payMode?: 'stripe' | 'demo' }>('/api/shop/orders', { headers: authHeaders(authToken) })
      setOrders(d.orders)
      if (d.payMode) setPayMode(d.payMode)
    } catch { setOrders([]) }
  }, [authToken])
  useEffect(() => { loadOrders() }, [loadOrders])

  // Stripe Checkout-dan geri qayıdış: ?odenis=ok&sifaris=...&session=...
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search)
    const odenis = sp.get('odenis')
    if (!odenis) return
    const orderId = sp.get('sifaris') || ''
    const sessionId = sp.get('session') || ''
    window.history.replaceState({}, '', window.location.pathname) // URL-i təmizlə
    if (!authToken) return
    if (odenis === 'ok' && orderId && sessionId) {
      (async () => {
        try {
          await apiJson('/api/shop/orders', { method: 'PATCH', headers: authHeaders(authToken), body: JSON.stringify({ id: orderId, action: 'confirm', sessionId }) })
          toast({ title: 'Ödəniş uğurlu ✓', description: 'Sifariş ödənildi və satıcıya göndərildi — statusu "Sifarişlərim"-də izləyin' })
          loadOrders(); loadProducts()
        } catch (e) {
          toast({ title: 'Ödəniş təsdiqi alınmadı', description: (e as Error).message })
        }
      })()
    } else if (odenis === 'legv') {
      toast({ title: 'Ödəniş ləğv edildi', description: 'Sifariş ödənilməmiş qaldı — istədiyiniz anda yenidən ödəyə bilərsiniz' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authToken])

  const startBuy = (p: ShopProduct) => {
    if (!authUser) { toast({ title: 'Əvvəlcə giriş edin' }); return }
    if (p.stock < 1) { toast({ title: 'Stok bitib', description: 'Bu məhsul hazırda sifariş qəbul etmir' }); return }
    setBuying(p); setPayOrderId(null); setQty('1'); setAddress(''); setPhone(''); setCard(''); setExp(''); setCvc(''); setStep('form')
  }

  const createOrder = async () => {
    if (!buying || !authToken) return
    if (!address.trim() || phone.trim().length < 7) { toast({ title: 'Ünvan və telefon tələb olunur' }); return }
    setBusy(true)
    try {
      const d = await apiJson<{ order: { id: string; total: number }; payMode?: 'stripe' | 'demo' }>('/api/shop/orders', { method: 'POST', headers: authHeaders(authToken), body: JSON.stringify({ productId: buying.id, qty: Number(qty) || 1, address, phone }) })
      setPayOrderId(d.order.id)
      if (d.payMode) setPayMode(d.payMode)
      setStep('pay')
      toast({ title: 'Sifariş yaradıldı', description: 'İndi ödənişi tamamlayın — ödənilməmiş sifariş satıcıya getmir' })
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) } finally { setBusy(false) }
  }

  const pay = async () => {
    if (!buying || !authToken || !payOrderId) return
    setBusy(true)
    try {
      const payload: Record<string, unknown> = { id: payOrderId, action: 'pay' }
      if (payMode !== 'stripe') payload.card = card.replace(/\s+/g, '') // yalnız DEMO rejimi
      const d = await apiJson<{ redirectUrl?: string }>('/api/shop/orders', {
        method: 'PATCH', headers: authHeaders(authToken),
        body: JSON.stringify(payload),
      })
      if (d.redirectUrl) {
        // STRIPE: kart məlumatı Stripe-in səhifəsində daxil edilir — bizə gəlmir
        toast({ title: 'Stripe səhifəsinə keçilir', description: 'Ödənişdən sonra avtomatik geri qayıdacaqsınız' })
        window.location.assign(d.redirectUrl)
        return
      }
      toast({ title: 'Ödəniş uğurlu ✓', description: 'Sifariş satıcıya göndərildi — statusu "Sifarişlərim"-də izləyin' })
      setBuying(null); setPayOrderId(null)
      loadOrders(); loadProducts()
    } catch (e) { toast({ title: 'Ödəniş alınmadı', description: (e as Error).message }) } finally { setBusy(false) }
  }

  const act = async (o: MyOrder, action: 'cancel' | 'delivered') => {
    if (!authToken) return
    try {
      const d = await apiJson<{ refunded?: boolean }>('/api/shop/orders', { method: 'PATCH', headers: authHeaders(authToken), body: JSON.stringify({ id: o.id, action }) })
      toast({
        title: action === 'cancel' ? 'Sifariş ləğv edildi' : 'Sifariş təhvil alındı ✓',
        description: action === 'cancel' ? (d.refunded ? 'Ödəniş kartınıza geri qaytarıldı' : undefined) : 'Təşəkkürlər!',
      })
      loadOrders(); loadProducts()
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) }
  }

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Market · Məhsul satışı"
        title="Market"
        sub="Satıcı və salon sahiblərinin məhsulları — kartla ödə, statusu izlə"
      />

      <div className="no-scrollbar -mx-1 mb-5 flex gap-2 overflow-x-auto px-1 py-0.5">
        <button type="button" data-active={tab === 'shop'} onClick={() => setTab('shop')} className="filter inline-flex items-center gap-1.5"><ShoppingBag className="size-3.5" aria-hidden="true" /> Kataloq</button>
        <button type="button" data-active={tab === 'orders'} onClick={() => { setTab('orders'); loadOrders() }} className="filter inline-flex items-center gap-1.5"><Package className="size-3.5" aria-hidden="true" /> Sifarişlərim</button>
      </div>

      {tab === 'shop' ? (
        <>
          <div className="mb-4 flex max-w-md">
            <input className={inputCls} placeholder="Məhsul axtar..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Axtarış" />
          </div>

          {products === null ? (
            <div className="pl-card flex items-center justify-center gap-2 p-10 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" aria-hidden="true" /> Yüklənir...</div>
          ) : products.length === 0 ? (
            <p className="pl-card p-8 text-center text-[14px] text-[var(--muted)]">Hələ satışda məhsul yoxdur.</p>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <article key={p.id} className="pl-card flex flex-col overflow-hidden">
                  <div className="relative aspect-[16/10] bg-[var(--tint)]">
                    {p.photo ? <img src={p.photo} alt={p.name} className="absolute inset-0 h-full w-full object-cover" loading="lazy" /> : <span className="absolute inset-0 flex items-center justify-center text-[var(--muted)]"><Package className="size-8" aria-hidden="true" /></span>}
                    <span className={cn('absolute left-2 top-2 rounded-full px-2.5 py-0.5 text-[11.5px] font-bold', p.stock === 0 ? 'bg-[var(--alert)]/90 text-white' : 'bg-[var(--surface)]/90 text-[var(--ink)] backdrop-blur')}>
                      {p.stock === 0 ? 'Stok bitib' : `Stok: ${p.stock}`}
                    </span>
                    {p.sellerRole === 'salon' && <span className="absolute right-2 top-2 rounded-full bg-[var(--deep)]/90 px-2.5 py-0.5 text-[11px] font-bold text-[var(--deep-ink)] backdrop-blur">Salon</span>}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="text-[16px] font-semibold text-[var(--ink)]">{p.name}</h3>
                    {p.description && <p className="mt-1 line-clamp-2 text-[13px] text-[var(--muted)]">{p.description}</p>}
                    <p className="mt-2 text-[16px] font-bold text-[var(--accent-text)]">{p.price} ₼</p>
                    <p className="mt-0.5 text-[12px] text-[var(--muted)]">Satıcı: {p.seller}</p>
                    <div className="mt-auto pt-3">
                      <button type="button" disabled={p.stock === 0} onClick={() => startBuy(p)} className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--deep)] px-4 py-2 text-[13.5px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90 disabled:opacity-40">
                        <ShoppingBag className="size-4" aria-hidden="true" /> {p.stock === 0 ? 'Stok bitib' : 'Sifariş et'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-3">
          {orders === null ? (
            <div className="pl-card flex items-center justify-center gap-2 p-10 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" aria-hidden="true" /> Yüklənir...</div>
          ) : orders.length === 0 ? (
            <p className="pl-card p-8 text-center text-[14px] text-[var(--muted)]">Hələ sifarişiniz yoxdur.</p>
          ) : orders.map((o) => (
            <div key={o.id} className="pl-card flex flex-wrap items-center gap-4 p-4">
              {o.product.photo ? <img src={o.product.photo} alt="" className="size-14 shrink-0 rounded-[12px] border border-[var(--line)] object-cover" /> : <span className="flex size-14 shrink-0 items-center justify-center rounded-[12px] bg-[var(--tint)] text-[var(--muted)]"><Package className="size-6" aria-hidden="true" /></span>}
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-[var(--ink)]">
                  {o.product.name} <span className="text-[13px] font-normal text-[var(--muted)]">× {o.qty}</span>
                  <span className={cn('rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold', STATUS_TONE[o.status])}>{STATUS_LABEL[o.status]}</span>
                  {!o.paid && o.status === 'yeni' && <span className="rounded-full border border-[var(--alert)]/40 bg-[var(--alert)]/10 px-2.5 py-0.5 text-[11.5px] font-semibold text-[var(--alert)]">Ödəniş gözləyir</span>}
                </p>
                <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">Satıcı: {o.seller} · {new Date(o.createdAt).toLocaleDateString('az')} · {o.phone}</p>
              </div>
              <p className="text-[15px] font-bold text-[var(--ink)]">{o.total} ₼</p>
              <div className="flex gap-1.5">
                {!o.paid && o.status === 'yeni' && (
                  <button type="button" onClick={() => {
                    setBuying({ id: o.product.id, name: o.product.name, description: '', photo: o.product.photo, price: o.product.price, stock: o.qty, seller: o.seller, sellerRole: '' })
                    setPayOrderId(o.id)
                    setQty(String(o.qty)); setAddress(o.address); setPhone(o.phone)
                    setCard(''); setExp(''); setCvc(''); setStep('pay')
                  }} className="inline-flex items-center gap-1 rounded-full bg-[var(--good)]/12 px-3.5 py-1.5 text-[12.5px] font-semibold text-[var(--good)] hover:bg-[var(--good)]/20">
                    <CreditCard className="size-3.5" aria-hidden="true" /> Ödə
                  </button>
                )}
                {o.paid && ['yeni', 'qebul'].includes(o.status) && (
                  <button type="button" onClick={() => act(o, 'cancel')} className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-[var(--alert)] hover:bg-[var(--alert)]/10">
                    <XCircle className="size-3.5" aria-hidden="true" /> Ləğv et (iade)
                  </button>
                )}
                {o.status === 'gonderildi' && (
                  <button type="button" onClick={() => act(o, 'delivered')} className="inline-flex items-center gap-1 rounded-full bg-[var(--good)]/12 px-3.5 py-1.5 text-[12.5px] font-semibold text-[var(--good)] hover:bg-[var(--good)]/20">
                    <Check className="size-3.5" aria-hidden="true" /> Teslim aldım
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sifariş + ödəniş modalı */}
      {buying && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="Sifariş">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-[var(--r-xl)] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-2xl sm:rounded-[var(--r-xl)] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="pl-eyebrow"><i aria-hidden="true" />{step === 'form' ? 'Sifariş məlumatları' : payMode === 'stripe' ? 'Ödəniş · Stripe' : 'Ödəniş · DEMO kart'}</p>
                <h3 className="mt-1.5 text-[17px] font-bold text-[var(--ink)]">{buying.name}</h3>
                <p className="text-[13px] text-[var(--muted)]">{buying.price} ₼ × {qty} = <b className="text-[var(--ink)]">{(buying.price * (Number(qty) || 1)).toFixed(2)} ₼</b></p>
              </div>
              <button type="button" onClick={() => setBuying(null)} aria-label="Bağla" className="rounded-full p-1.5 text-[var(--muted)] hover:bg-[var(--tint)] hover:text-[var(--ink)]"><X className="size-4" aria-hidden="true" /></button>
            </div>

            {step === 'form' ? (
              <div className="mt-4 space-y-3">
                <label className="block">
                  <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[var(--muted)]">Sayı (stok: {buying.stock})</span>
                  <input className={inputCls} inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value)} aria-label="Sayı" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[var(--muted)]">Çatdırılma ünvanı</span>
                  <textarea className={inputCls} rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Şəhər, küçə, bina, mənzil..." />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[var(--muted)]">Telefon</span>
                  <input className={inputCls} inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+994 50 000 00 00" />
                </label>
                <button type="button" disabled={busy} onClick={createOrder} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--deep)] px-5 py-3 text-[14.5px] font-semibold text-[var(--deep-ink)] hover:opacity-90 disabled:opacity-50">
                  {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Truck className="size-4" aria-hidden="true" />} Ödənişə keç
                </button>
              </div>
            ) : payMode === 'stripe' ? (
              <div className="mt-4 space-y-3">
                <div className="rounded-[12px] border border-[var(--line)] bg-[var(--tint)] p-3.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
                  <b className="text-[var(--ink)]">Stripe ilə təhlükəsiz ödəniş:</b> düyməyə basanda
                  Stripe-in qorunan ödəniş səhifəsinə keçəcəksiniz — kart məlumatınız saytımıza
                  HEÇ GƏLMİR, ödənişdən sonra avtomatik geri qayıdacaqsınız.
                </div>
                <button type="button" disabled={busy} onClick={pay} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--good)] px-5 py-3 text-[14.5px] font-semibold text-white hover:opacity-90 disabled:opacity-50">
                  {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <CreditCard className="size-4" aria-hidden="true" />} Stripe ilə {(buying.price * (Number(qty) || 1)).toFixed(2)} ₼ ödə
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="rounded-[12px] border border-[var(--line)] bg-[var(--tint)] p-3.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
                  <b className="text-[var(--ink)]">DEMO ödəniş:</b> real ödəniş provayderi seçilənə qədər test kartı ilə işləyir —
                  <b className="text-[var(--ink)]"> 4242 4242 4242 4242</b>. Kart məlumatınız heç yerdə saxlanmır.
                </div>
                <label className="block">
                  <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[var(--muted)]">Kart nömrəsi</span>
                  <input className={inputCls} inputMode="numeric" value={card} onChange={(e) => setCard(e.target.value)} placeholder="4242 4242 4242 4242" />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[var(--muted)]">Vaxt (AA/İİ)</span>
                    <input className={inputCls} value={exp} onChange={(e) => setExp(e.target.value)} placeholder="12/28" />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[var(--muted)]">CVC</span>
                    <input className={inputCls} inputMode="numeric" value={cvc} onChange={(e) => setCvc(e.target.value)} placeholder="123" />
                  </label>
                </div>
                <button type="button" disabled={busy} onClick={pay} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--good)] px-5 py-3 text-[14.5px] font-semibold text-white hover:opacity-90 disabled:opacity-50">
                  {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <CreditCard className="size-4" aria-hidden="true" />} {(buying.price * (Number(qty) || 1)).toFixed(2)} ₼ ödə
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <TipNote>
        {payMode === 'stripe'
          ? 'Ödəniş Stripe-in təhlükəsiz səhifəsində aparılır — kart məlumatı sayta GƏLMİR. Ödəniş uğurlu olanda stokdan düşür və sifariş satıcıya görünür; göndərilməmiş sifarişi ləğv etsəniz pul Stripe-dən GERİ QAYIDIR və stok bərpa olunur.'
          : 'Ödəniş uğurlu olanda məhsul stokdan düşür və sifariş satıcıya görünür. Göndərilməmiş sifarişi ləğv etsəniz pul geri qaytarılır və stok bərpa olunur. Ödənişi tamamlanmamış sifarişlər satıcıya göndərilmir.'}
      </TipNote>
    </div>
  )
}
