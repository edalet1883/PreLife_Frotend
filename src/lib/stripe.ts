// STRIPE — fetch əsaslı minimal köməkçilər (bölmə 5, real ödəniş rejimi).
// Seçim: Stripe CHECKOUT səhifəsi (hosted) — kart məlumatı HEÇ VAXT bizim
// serverə daxil olmur, istifadəçi birbaşa Stripe-in təhlükəsiz səhifəsində
// ödəyir və sifarişə geri qayıdır. STRIPE_SECRET_KEY təyin olunmayınca
// sayt avtomatik DEMO kart rejimində işləməyə davam edir.
//
// Render panelində əlavə edin (Environment → Add):
//   STRIPE_SECRET_KEY = sk_test_...  (test) və ya sk_live_... (real)
//   STRIPE_CURRENCY   = azn         (default: azn — istəyə görə usd/eur)
//   STRIPE_WEBHOOK_SECRET (istəyə bağlı — imza yoxlaması üçün)

const API = 'https://api.stripe.com/v1'

export function stripeEnabled(): boolean {
  return !!process.env.STRIPE_SECRET_KEY?.trim()
}

export function stripeCurrency(): string {
  return (process.env.STRIPE_CURRENCY || 'azn').toLowerCase()
}

export function payMode(): 'stripe' | 'demo' {
  return stripeEnabled() ? 'stripe' : 'demo'
}

interface StripeErrorShape { error?: { message?: string } }

/** Stripe API-yə form-encoded sorğu göndərir, xətaları Azərbaycan dilində qaytarır. */
async function stripeFetch(path: string, params: Record<string, string>, method: 'GET' | 'POST' = 'POST') {
  const key = process.env.STRIPE_SECRET_KEY!.trim()
  let res: Response
  if (method === 'GET') {
    res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${key}` } })
  } else {
    res = await fetch(`${API}${path}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(params).toString(),
    })
  }
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown> & StripeErrorShape
  if (!res.ok) {
    const msg = data?.error?.message || `HTTP ${res.status}`
    throw new Error(`Stripe xətası: ${msg}`)
  }
  return data as Record<string, unknown>
}

/** Kart şəkli yalnız mütləq http(s) link olduqda göndərilir (data:/nisbi yollara icazə yoxdur). */
function absPhoto(photo: string | null | undefined, origin: string): string | undefined {
  if (!photo) return undefined
  if (/^https?:\/\//.test(photo)) return photo
  if (photo.startsWith('/')) return origin + photo
  return undefined
}

export interface CheckoutArgs {
  orderId: string
  product: { name: string; photo: string | null }
  qty: number
  total: number // bütün məbləğ (qiymət × say) — manat
  buyerEmail: string
  origin: string // https://... əsas ünvan (success/cancel URL-lər üçün)
}

export interface StripeCheckoutSession {
  id: string
  url: string
  paymentIntent: string | null
  paymentStatus: string
  metadata: Record<string, string>
}

/** Sifariş üçün Checkout sessiyası yaradır → istifadəçini `url`-ə yönləndiririk. */
export async function createCheckoutSession(args: CheckoutArgs): Promise<StripeCheckoutSession> {
  const origin = args.origin.replace(/\/+$/, '')
  const successUrl = `${origin}/?odenis=ok&sifaris=${args.orderId}&session={CHECKOUT_SESSION_ID}`
  const cancelUrl = `${origin}/?odenis=legv&sifaris=${args.orderId}`
  const p: Record<string, string> = {
    mode: 'payment',
    'line_items[0][quantity]': String(Math.max(1, Math.round(args.qty))),
    'line_items[0][price_data][currency]': stripeCurrency(),
    // AZN iki ondalıklı valyutadır → vahid məbləğ qəpiklə (×100) göndərilir
    'line_items[0][price_data][unit_amount]': String(Math.round((args.total / Math.max(1, args.qty)) * 100)),
    'line_items[0][price_data][product_data][name]': args.product.name.slice(0, 120),
    success_url: successUrl,
    cancel_url: cancelUrl,
    customer_email: args.buyerEmail,
    client_reference_id: args.orderId,
    'metadata[orderId]': args.orderId,
  }
  const img = absPhoto(args.product.photo, origin)
  if (img) p['line_items[0][price_data][product_data][images][0]'] = img.slice(0, 2048)

  const s = await stripeFetch('/checkout/sessions', p)
  return {
    id: String(s.id ?? ''),
    url: String(s.url ?? ''),
    paymentIntent: (s.payment_intent as string) ?? null,
    paymentStatus: String((s as Record<string, unknown>).payment_status ?? ''),
    metadata: (s.metadata as Record<string, string>) ?? {},
  }
}

/** Sessiyanı oxuyur — geri qayıtdan sonra ödənişi TƏSDİQ etmək üçün. */
export async function retrieveCheckoutSession(sessionId: string): Promise<StripeCheckoutSession> {
  const s = await stripeFetch(`/checkout/sessions/${encodeURIComponent(sessionId)}`, {}, 'GET')
  return {
    id: String(s.id ?? ''),
    url: String(s.url ?? ''),
    paymentIntent: (s.payment_intent as string) ?? null,
    paymentStatus: String(s.payment_status ?? ''),
    metadata: (s.metadata as Record<string, string>) ?? {},
  }
}

/** Ödənişi geri qaytarır (ləğv edilən sifarişlər üçün). paymentIntent = "pi_..." */
export async function refundPayment(paymentIntent: string): Promise<string> {
  const r = await stripeFetch('/refunds', { payment_intent: paymentIntent })
  return String(r.id ?? '')
}

/** Webhook imza yoxlaması (STRIPE_WEBHOOK_SECRET təyin olunubsа). */
export async function verifyStripeSignature(rawBody: string, header: string | null, secret: string): Promise<boolean> {
  if (!header) return false
  const parts = header.split(',').reduce<Record<string, string[]>>((acc, kv) => {
    const [k, v] = kv.split('=')
    if (k && v) (acc[k.trim()] ||= []).push(v.trim())
    return acc
  }, {})
  const timestamp = parts.t?.[0]
  if (!timestamp) return false
  const crypto = await import('node:crypto')
  const expected = crypto.createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex')
  const got = (parts.v1 || []).map((v) => v)
  return got.some((v) => {
    const a = Buffer.from(v)
    const b = Buffer.from(expected)
    return a.length === b.length && crypto.timingSafeEqual(a, b)
  })
}
