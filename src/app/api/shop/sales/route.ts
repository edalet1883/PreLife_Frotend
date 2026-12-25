// /api/shop/sales — SATICI tərəfi (bölmə 5): satıcı və salon sahibi üçün.
//   GET   — mənim satışlarım (YALNIZ ÖDƏNİLMİŞ sifarişlər — ödənilməmiş alıcıda qalır)
//            + hesabat: cəmi satış, komissiya (5%), alacaq.
//   PATCH — { id, action: 'accept' | 'ship' | 'cancel', note? }
//            accept — "qebul";  ship — "gonderildi";  cancel — ləğv + iade + stok geri.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'
import { SELLER_ROLES } from '@/lib/roles'

const COMMISSION_RATE = 0.05

export async function GET(req: NextRequest) {
  const me = await requireRole(req, ...SELLER_ROLES)
  if (!me) return NextResponse.json({ error: 'Bu bölmə satıcı və salon sahibi üçündür' }, { status: 403 })

  const orders = await db.shopOrder.findMany({
    where: { sellerId: me.id, paid: true }, // ödənilməmiş sifariş satıcıya GİRMƏZ
    orderBy: { createdAt: 'desc' },
    include: {
      product: { select: { id: true, name: true, photo: true, price: true } },
      buyer: { select: { id: true, name: true, email: true } },
    },
    take: 200,
  })

  // Hesabat: ləğv edilməmiş ödənilmiş satışlar üzərindən komissiya hesablanır
  const active = orders.filter((o) => o.status !== 'legv')
  const totalSales = active.reduce((a, o) => a + o.total, 0)
  const done = active.filter((o) => o.status === 'catdirildi').reduce((a, o) => a + o.total, 0)
  const commission = Math.round(totalSales * COMMISSION_RATE * 100) / 100
  const stats = {
    totalSales: Math.round(totalSales * 100) / 100,
    commission,
    payout: Math.round((totalSales - commission) * 100) / 100, // alacaq
    doneSales: Math.round(done * 100) / 100,
    count: active.length,
    rate: COMMISSION_RATE,
  }

  return NextResponse.json({
    stats,
    orders: orders.map((o) => ({
      id: o.id,
      product: o.product,
      buyer: o.buyer,
      qty: o.qty,
      total: o.total,
      commission: o.commission,
      payout: Math.round((o.total - o.commission) * 100) / 100,
      status: o.status,
      address: o.address,
      phone: o.phone,
      createdAt: o.createdAt,
    })),
  })
}

export async function PATCH(req: NextRequest) {
  const me = await requireRole(req, ...SELLER_ROLES)
  if (!me) return NextResponse.json({ error: 'Bu bölmə satıcı və salon sahibi üçündür' }, { status: 403 })
  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '')
  const action = String(body?.action ?? '')

  const order = await db.shopOrder.findUnique({ where: { id }, include: { product: true, buyer: true } })
  if (!order || order.sellerId !== me.id) return NextResponse.json({ error: 'Sifariş tapılmadı' }, { status: 404 })
  if (!order.paid) return NextResponse.json({ error: 'Ödənilməmiş sifariş satıcıda görünmür' }, { status: 400 })

  if (action === 'accept') {
    if (order.status !== 'yeni') return NextResponse.json({ error: 'Yalnız yeni sifariş qəbul edilə bilər' }, { status: 400 })
    await db.$transaction([
      db.shopOrder.update({ where: { id }, data: { status: 'qebul' } }),
      db.notification.create({ data: { userId: order.buyerId, title: 'Sifarişiniz qəbul edildi ✓', body: `${order.product.name} × ${order.qty} — satıcı sifarişi hazırlayır.` } }),
    ])
    return NextResponse.json({ ok: true })
  }

  if (action === 'ship') {
    if (order.status !== 'qebul') return NextResponse.json({ error: 'Əvvəlcə sifarişi qəbul edin' }, { status: 400 })
    await db.$transaction([
      db.shopOrder.update({ where: { id }, data: { status: 'gonderildi' } }),
      db.notification.create({ data: { userId: order.buyerId, title: 'Sifarişiniz yola salındı 🚚', body: `${order.product.name} × ${order.qty} — çatdırılma üzrə. Təhvil alınanda "Teslim aldım" düyməsini basın.` } }),
    ])
    return NextResponse.json({ ok: true })
  }

  if (action === 'cancel') {
    if (['gonderildi', 'catdirildi', 'legv'].includes(order.status)) {
      return NextResponse.json({ error: 'Bu mərhələdə sifariş ləğv edilə bilməz' }, { status: 400 })
    }
    const note = String(body?.note ?? '').slice(0, 300) || 'Satıcı tərəfindən ləğv edildi — ödəniş geri qaytarıldı'
    await db.$transaction([
      db.shopOrder.update({ where: { id }, data: { status: 'legv', paid: false, cancelledBy: 'seller', cancelNote: note } }),
      db.product.update({ where: { id: order.productId }, data: { stock: { increment: order.qty } } }),
      db.notification.create({ data: { userId: order.buyerId, title: 'Sifariş ləğv edildi', body: `${order.product.name} × ${order.qty} — ${note}. Ödəniş kartınıza geri qaytarıldı.` } }),
    ])
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Əməliyyat yanlışdır (accept/ship/cancel)' }, { status: 400 })
}

export const dynamic = 'force-dynamic'
