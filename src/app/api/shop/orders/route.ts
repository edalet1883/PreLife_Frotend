// /api/shop/orders — ALICI tərəfi (bölmə 5).
//   GET   — mənim sifarişlərim (ödənilməmişlər də dahil — satıcıya GETMƏZ)
//   POST  — yeni sifariş YARADIR: { productId, qty, address, phone }
//           → status "yeni", paid=false. Ödənişə qədər satıcıya GÖRÜNMƏZ.
//   PATCH — alıcı əməliyyatları: { id, action: 'pay' | 'cancel' | 'delivered', card? }
//           pay       → DEMO ödəniş (kart məlumatı SAXBUR saxlanmır!) — stok düşür,
//                       sifariş satıcıya görünür.
//           cancel    → yalnız GÖNDƏRİLMƏMİŞ (yeni/qebul) sifarişi ləğv edir —
//                       ödəniş geri qaytarılır, stok GERİ ƏLAVƏ olunur.
//                       Ödənilməmiş sifarişi də silir.
//           delivered → "teslim edildi" — alıcı təsdiqi.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authUser } from '@/lib/auth'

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
  return NextResponse.json({ order: { id: order.id, total: order.total } }, { status: 201 })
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
    // ÖDƏNİŞ SİSTEMİ: hazırda DEMO provayder (test kartı).
    // Real provayder (Stripe, lokal bank EPOS və s.) SEÇİLMƏDƏN ƏVVƏL istifadəçi ilə
    // razılaşdırılmalıdır — kart məlumatı HEÇ YERDƏ saxlanmır.
    const card = String(body?.card ?? '').replace(/\s+/g, '')
    if (!/^\d{16}$/.test(card)) return NextResponse.json({ error: 'Kart nömrəsi yanlışdır (16 rəqəm, test kartı: 4242 4242 4242 4242)' }, { status: 400 })
    if (String(body?.exp ?? '') && !/^\d{2}\/\d{2}$/.test(String(body?.exp ?? ''))) {
      return NextResponse.json({ error: 'Kart vaxtı formatı: AA/İİ' }, { status: 400 })
    }
    // Stok təkrar yoxlanılır (bu arada azalmış ola bilər)
    if (order.product.stock < order.qty) {
      return NextResponse.json({ error: `Stok bitib — hazırda ${order.product.stock} ədəd var` }, { status: 400 })
    }
    // Ödəniş uğurlu (demo) → stok düşür, sifariş satıcıya gedir
    await db.$transaction([
      db.product.update({ where: { id: order.productId }, data: { stock: { decrement: order.qty } } }),
      db.shopOrder.update({ where: { id }, data: { paid: true, paymentRef: `DEMO-${Date.now().toString(36).toUpperCase()}` } }),
      db.notification.create({ data: { userId: order.sellerId, title: 'Yeni ödənilmiş sifariş 💳', body: `${order.product.name} × ${order.qty} — ${order.total} ₼ · ${me.name} — "Öz İşim → Sifarişlər"-də aç.` } }),
    ])
    return NextResponse.json({ ok: true, paid: true })
  }

  if (action === 'cancel') {
    if (order.status === 'legv') return NextResponse.json({ error: 'Sifariş artıq ləğv edilib' }, { status: 400 })
    if (['gonderildi', 'catdirildi'].includes(order.status)) {
      return NextResponse.json({ error: 'Sifariş yola salınıb — artıq ləğv edilə bilməz' }, { status: 400 })
    }
    // Ödənilibsə: pul GERİ QAYIDIR (demo refund) + stok GERİ ƏLAVƏ
    await db.$transaction([
      db.shopOrder.update({ where: { id }, data: { status: 'legv', paid: false, cancelledBy: 'buyer', cancelNote: 'Alıcı tərəfindən ləğv edildi — ödəniş geri qaytarıldı' } }),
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

  return NextResponse.json({ error: 'Əməliyyat yanlışdır (pay/cancel/delivered)' }, { status: 400 })
}

export const dynamic = 'force-dynamic'
