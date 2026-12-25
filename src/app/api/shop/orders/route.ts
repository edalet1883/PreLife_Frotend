// /api/shop/orders — ALICI tərəfi (bölmə 5).
//   GET   — mənim sifarişlərim (ödənilməmişlər də dahil — satıcıya GETMƏZ) + payMode
//   POST  — yeni sifariş YARADIR: { productId, qty, address, phone }
//           → status "yeni", paid=false. Ödənişə qədər satıcıya GÖRÜNMƏZ.
//   PATCH — alıcı əməliyyatları: { id, action: 'pay' | 'confirm' | 'cancel' | 'delivered', card?/sessionId? }
//           pay       → STRIPE rejimi: Checkout sessiyası → { redirectUrl }
//                       (kart Stripe-in səhifəsində — bizim serverə kart məlumatı
//                       HEÇ GELMİR). DEMO rejimi: test kartı (saxlanmır).
//           confirm   → Stripe-dən qayıdan istifadəçi: sessiya 'paid' idsə
//                       stok düşür, sifariş satıcıya görünür (idempotent).
//           cancel    → yalnız GÖNDƏRİLMƏMİŞ (yeni/qebul) sifarişi ləğv edir —
//                       ödəniş Stripe-dən (və ya demo) GERİ QAYIDIR, stok bərpa olunur.
//           delivered → "teslim edildi" — alıcı təsdiqi.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authUser } from '@/lib/auth'
import {
  payMode, stripeEnabled, createCheckoutSession, retrieveCheckoutSession, refundPayment,
} from '@/lib/stripe'

const COMMISSION_RATE = 0.05 // platform komissiyası: 5%

export async function GET(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })

  const orders = await db.shopOrder.findMany({
    where: { buyerId: me.id },
    orderBy: { createdAt: 'desc' },
    include: { product: { select: { id: true, name: true, photo: true, price: true } }, seller: { select: { name: true } } },
    take: 100,
  })

  return NextResponse.json({
    payMode: payMode(),
    orders: orders.map((o) => ({
      id: o.id,
      product: o.product,
      seller: o.seller.name,
      qty: o.qty,
      total: o.total,
      status: o.status,
      paid: o.paid,
      address: o.address,
      phone: o.phone,
      createdAt: o.createdAt,
    })),
  })
}

export async function POST(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const body = await req.json().catch(() => null)

  const productId = String(body?.productId ?? '')
  const qty = Math.round(Number(body?.qty) || 0)
  const address = String(body?.address ?? '').trim()
  const phone = String(body?.phone ?? '').trim()
  if (!productId || qty < 1) return NextResponse.json({ error: 'Məhsul və say (≥1) tələb olunur' }, { status: 400 })
  if (!address || phone.length < 7) return NextResponse.json({ error: 'Çatdırılma ünvanı və telefon tələb olunur' }, { status: 400 })

  const product = await db.product.findUnique({ where: { id: productId }, include: { seller: true } })
  if (!product || !product.active) return NextResponse.json({ error: 'Məhsul tapılmadı' }, { status: 404 })
  if (product.sellerId === me.id) return NextResponse.json({ error: 'Öz məhsulunuzu sifariş edə bilməzsiniz' }, { status: 400 })
  if (product.stock < qty) return NextResponse.json({ error: `Stokda yalnız ${product.stock} ədəd var` }, { status: 400 })

  const total = Math.round(product.price * qty * 100) / 100
  const order = await db.shopOrder.create({
    data: {
      productId, sellerId: product.sellerId, buyerId: me.id,
      qty, address: address.slice(0, 300), phone: phone.slice(0, 30),
      total, commission: Math.round(total * COMMISSION_RATE * 100) / 100,
      status: 'yeni', paid: false,
    },
  })
  // Stok hələ DÜŞMÜR — yalnız ödəniş uğurlu olanda düşür.
  return NextResponse.json({ order: { id: order.id, total: order.total }, payMode: payMode() }, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '')
  const action = String(body?.action ?? '')

  const order = await db.shopOrder.findUnique({ where: { id }, include: { product: true, seller: true } })
  if (!order || order.buyerId !== me.id) return NextResponse.json({ error: 'Sifariş tapılmadı' }, { status: 404 })

  if (action === 'pay') {
    if (order.paid) return NextResponse.json({ error: 'Sifariş artıq ödənilib' }, { status: 400 })
    // Stok təkrar yoxlanılır (bu arada azalmış ola bilər)
    if (order.product.stock < order.qty) {
      return NextResponse.json({ error: `Stok bitib — hazırda ${order.product.stock} ədəd var` }, { status: 400 })
    }

    // ---------- STRİPE REJİMİ: kart Stripe-in səhifəsində daxil edilir ----------
    if (stripeEnabled()) {
      try {
        const session = await createCheckoutSession({
          orderId: order.id,
          product: { name: order.product.name, photo: order.product.photo },
          qty: order.qty,
          total: order.total,
          buyerEmail: me.email,
          origin: process.env.APP_URL?.trim() || req.nextUrl.origin,
        })
        await db.shopOrder.update({ where: { id }, data: { stripeSessionId: session.id } })
        return NextResponse.json({ ok: true, mode: 'stripe', redirectUrl: session.url })
      } catch (e) {
        console.error('stripe checkout xətası:', e)
        return NextResponse.json({ error: (e as Error).message || 'Stripe ödənişi hazırlanmadı' }, { status: 502 })
      }
    }

    // ---------- DEMO REJİMİ (STRIPE_SECRET_KEY təyin olunmayanda) ----------
    const card = String(body?.card ?? '').replace(/\s+/g, '')
    if (!/^\d{16}$/.test(card)) return NextResponse.json({ error: 'Kart nömrəsi yanlışdır (16 rəqəm, test kartı: 4242 4242 4242 4242)' }, { status: 400 })
    if (String(body?.exp ?? '') && !/^\d{2}\/\d{2}$/.test(String(body?.exp ?? ''))) {
      return NextResponse.json({ error: 'Kart vaxtı formatı: AA/İİ' }, { status: 400 })
    }
    // Ödəniş uğurlu (demo) → stok düşür, sifariş satıcıya gedir
    await db.$transaction([
      db.product.update({ where: { id: order.productId }, data: { stock: { decrement: order.qty } } }),
      db.shopOrder.update({ where: { id }, data: { paid: true, paymentRef: `DEMO-${Date.now().toString(36).toUpperCase()}` } }),
      db.notification.create({ data: { userId: order.sellerId, title: 'Yeni ödənilmiş sifariş 💳', body: `${order.product.name} × ${order.qty} — ${order.total} ₼ · ${me.name} — "Öz İşim → Sifarişlər"-də aç.` } }),
    ])
    return NextResponse.json({ ok: true, paid: true, mode: 'demo' })
  }

  if (action === 'confirm') {
    // Stripe Checkout-dan geri qayıdış: { id, sessionId }
    if (!stripeEnabled()) return NextResponse.json({ error: 'Stripe rejimi deyil' }, { status: 400 })
    const sessionId = String(body?.sessionId ?? '')
    if (!sessionId) return NextResponse.json({ error: 'Sessiya tələb olunur' }, { status: 400 })
    if (order.paid) return NextResponse.json({ ok: true, paid: true, already: true })
    try {
      const session = await retrieveCheckoutSession(sessionId)
      if (session.metadata?.orderId && session.metadata.orderId !== order.id) {
        return NextResponse.json({ error: 'Sessiya bu sifarişə aid deyil' }, { status: 400 })
      }
      if (session.paymentStatus !== 'paid') {
        return NextResponse.json({ error: 'Ödəniş hələ tamamlanmayıb' }, { status: 402 })
      }
      // Təkrar stok yoxlaması — bitibsə avtomatik refund edirik
      if (order.product.stock < order.qty) {
        if (session.paymentIntent) await refundPayment(session.paymentIntent).catch(() => {})
        return NextResponse.json({ error: 'Ödəniş zamanı stok bitdi — pul geri qaytarıldı' }, { status: 409 })
      }
      await db.$transaction([
        db.product.update({ where: { id: order.productId }, data: { stock: { decrement: order.qty } } }),
        db.shopOrder.update({ where: { id }, data: { paid: true, paymentRef: session.paymentIntent || `stripe-${session.id}` } }),
        db.notification.create({ data: { userId: order.sellerId, title: 'Yeni ödənilmiş sifariş 💳', body: `${order.product.name} × ${order.qty} — ${order.total} ₼ · ${me.name} — "Öz İşim → Sifarişlər"-də aç.` } }),
      ])
      return NextResponse.json({ ok: true, paid: true })
    } catch (e) {
      console.error('stripe confirm xətası:', e)
      return NextResponse.json({ error: (e as Error).message || 'Ödəniş təsdiqi alınmadı' }, { status: 502 })
    }
  }

  if (action === 'cancel') {
    if (order.status === 'legv') return NextResponse.json({ error: 'Sifariş artıq ləğv edilib' }, { status: 400 })
    if (['gonderildi', 'catdirildi'].includes(order.status)) {
      return NextResponse.json({ error: 'Sifariş yola salınıb — artıq ləğv edilə bilməz' }, { status: 400 })
    }
    // Ödənilibsə: pul GERİ QAYIDIR (Stripe refund və ya demo) + stok GERİ ƏLAVƏ
    let refundNote = 'Alıcı tərəfindən ləğv edildi — ödəniş geri qaytarıldı'
    if (order.paid && order.paymentRef.startsWith('pi_')) {
      // Stripe ödənişi — real refund
      try {
        const refundId = await refundPayment(order.paymentRef)
        refundNote = `Alıcı tərəfindən ləğv edildi — Stripe geri ödəniş: ${refundId}`
      } catch (e) {
        console.error('stripe refund xətası:', e)
        return NextResponse.json({ error: 'Geri ödəniş alınmadı, bir azdan yenidən cəhd edin' }, { status: 502 })
      }
    }
    await db.$transaction([
      db.shopOrder.update({ where: { id }, data: { status: 'legv', paid: false, cancelledBy: 'buyer', cancelNote: refundNote } }),
      db.product.update({ where: { id: order.productId }, data: { stock: { increment: order.qty } } }),
      ...(order.paid
        ? [db.notification.create({ data: { userId: order.sellerId, title: 'Sifariş ləğv edildi', body: `${order.product.name} × ${order.qty} — alıcı ləğv etdi, ödəniş geri qaytarıldı, stok bərpa olundu.` } })]
        : []),
    ])
    return NextResponse.json({ ok: true, cancelled: true, refunded: order.paid })
  }

  if (action === 'delivered') {
    if (!order.paid || order.status !== 'gonderildi') {
      return NextResponse.json({ error: 'Yalnız göndərilmiş sifariş "teslim edildi" edilə bilər' }, { status: 400 })
    }
    await db.$transaction([
      db.shopOrder.update({ where: { id }, data: { status: 'catdirildi' } }),
      db.notification.create({ data: { userId: order.sellerId, title: 'Sifariş təhvil verildi ✓', body: `${order.product.name} × ${order.qty} — alıcı təsdiq etdi.` } }),
    ])
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Əməliyyat yanlışdır (pay/confirm/cancel/delivered)' }, { status: 400 })
}

export const dynamic = 'force-dynamic'
