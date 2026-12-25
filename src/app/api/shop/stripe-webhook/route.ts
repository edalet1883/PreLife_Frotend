// POST /api/shop/stripe-webhook — Stripe webhook (kölgədə qalan ödənişlər üçün).
// İstifadəçi Stripe-də ödəyib geri QAYITMADIĞI halda bu uc "checkout.session.completed"
// hadisəsi ilə sifarişi ödənilmiş kimi işarələyir (idempotent — ikili stok düşmür).
//
// Render panelində: Environment → STRIPE_WEBHOOK_SECRET (Stripe Dashboard →
// Developers → Webhooks → endpoint: https://<sizin-sayt>.onrender.com/api/shop/stripe-webhook
// · hadisə: checkout.session.completed). STRIPE_WEBHOOK_SECRET təyin olunmayınca
// imza yoxlaması SÖNDÜRÜLÜR (yalnız test rejimi üçün).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { stripeEnabled, verifyStripeSignature, refundPayment } from '@/lib/stripe'

async function markPaid(orderId: string, paymentIntent: string | null) {
  const order = await db.shopOrder.findUnique({ where: { id: orderId }, include: { product: true, seller: true } })
  if (!order) return
  if (order.paid) return // artıq işlənib (confirm və ya əvvəlki webhook)
  if (order.product.stock < order.qty) {
    // ödəniş var, stok yoxdur → refund
    if (paymentIntent) await refundPayment(paymentIntent).catch(() => {})
    await db.shopOrder.update({ where: { id: order.id }, data: { status: 'legv', cancelledBy: 'buyer', cancelNote: 'Stok bitdiyi üçün avtomatik ləğv — pul geri qaytarıldı' } })
    return
  }
  await db.$transaction([
    db.product.update({ where: { id: order.productId }, data: { stock: { decrement: order.qty } } }),
    db.shopOrder.update({ where: { id: order.id }, data: { paid: true, paymentRef: paymentIntent || order.paymentRef } }),
    db.notification.create({ data: { userId: order.sellerId, title: 'Yeni ödənilmiş sifariş 💳', body: `${order.product.name} × ${order.qty} — ${order.total} ₼ — "Öz İşim → Sifarişlər"-də aç.` } }),
  ])
}

export async function POST(req: NextRequest) {
  if (!stripeEnabled()) return NextResponse.json({ received: true })
  const raw = await req.text()
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim()
  if (secret && !(await verifyStripeSignature(raw, req.headers.get('stripe-signature'), secret))) {
    return NextResponse.json({ error: 'İmza yanlışdır' }, { status: 400 })
  }
  let event: { type?: string; data?: { object?: Record<string, unknown> } }
  try { event = JSON.parse(raw) } catch { return NextResponse.json({ received: true }) }

  const obj = event.data?.object ?? {}
  const metadata = (obj.metadata as Record<string, string> | undefined) ?? {}
  const orderId = metadata.orderId || String(obj.client_reference_id ?? '')

  if (orderId && ['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type ?? '')) {
    const paymentStatus = String(obj.payment_status ?? '')
    if (paymentStatus === 'paid') {
      await markPaid(orderId, (obj.payment_intent as string) ?? null).catch((e) => console.error('webhook markPaid xətası:', e))
    }
  }
  return NextResponse.json({ received: true })
}

export const dynamic = 'force-dynamic'
