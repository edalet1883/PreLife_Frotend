// /api/shop/products — ÜRÜN SATIŞI (bölmə 5).
//   GET    — ictimai: aktiv məhsullar (stoku 0 olsa da görünür, amma sifariş alınmaz)
//   POST   — satıcı/salon sahibi: yeni məhsul (ad, şəkil, fiyat, adet)
//   PATCH  — öz məhsulunu redaktə (ad, şəkil, fiyat, adet, aktivlik)
//   DELETE — öz məhsulunu sil
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'
import { SELLER_ROLES } from '@/lib/roles'

const isImage = (v: unknown): boolean => {
  if (typeof v !== 'string') return false
  return v.startsWith('data:image/') || v.startsWith('/images/') || /^https?:\/\//.test(v)
}
const imgVal = (v: unknown): string => (isImage(v) ? String(v).slice(0, 2_000_000) : '')

export async function GET(req: NextRequest) {
  const mine = req.nextUrl.searchParams.get('mine') === '1'
  const q = (req.nextUrl.searchParams.get('q') ?? '').trim().toLowerCase()

  // ?mine=1 — satıcı/salon sahibi ÖZ məhsullarını (deaktivlər də dahil) görür
  if (mine) {
    const me = await requireRole(req, ...SELLER_ROLES)
    if (!me) return NextResponse.json({ error: 'Yalnız satıcı və salon sahibi üçündür' }, { status: 403 })
    const own = await db.product.findMany({
      where: { sellerId: me.id },
      orderBy: { createdAt: 'desc' },
      take: 200,
    })
    return NextResponse.json({ products: own })
  }

  const products = await db.product.findMany({
    where: { active: true, ...(q ? { OR: [{ name: { contains: q } }, { description: { contains: q } }] } : {}) },
    orderBy: { createdAt: 'desc' },
    include: { seller: { select: { id: true, name: true, role: true } } },
    take: 100,
  })

  return NextResponse.json({
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      photo: p.photo,
      price: p.price,
      stock: p.stock,
      seller: p.seller.name,
      sellerRole: p.seller.role, // "satici" | "salon" — kimin satdığı görünür
    })),
  })
}

export async function POST(req: NextRequest) {
  const me = await requireRole(req, ...SELLER_ROLES)
  if (!me) return NextResponse.json({ error: 'Məhsul satmaq yalnız satıcı və salon sahibi üçündür' }, { status: 403 })
  const body = await req.json().catch(() => null)

  const name = String(body?.name ?? '').trim()
  const price = Number(body?.price)
  const stock = Math.round(Number(body?.stock) || 0)
  if (!name || !(price > 0)) return NextResponse.json({ error: 'Məhsul adı və düzgün qiymət tələb olunur' }, { status: 400 })
  if (stock < 0) return NextResponse.json({ error: 'Stok mənfi ola bilməz' }, { status: 400 })

  const photo = imgVal(body?.photo)
  const p = await db.product.create({
    data: {
      sellerId: me.id,
      name: name.slice(0, 140),
      description: String(body?.description ?? '').slice(0, 800),
      photo,
      price: Math.round(price * 100) / 100,
      stock,
    },
  })
  return NextResponse.json({ product: p }, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const me = await requireRole(req, ...SELLER_ROLES)
  if (!me) return NextResponse.json({ error: 'Məhsul satmaq yalnız satıcı və salon sahibi üçündür' }, { status: 403 })
  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '')
  const p = await db.product.findUnique({ where: { id } })
  if (!p || p.sellerId !== me.id) return NextResponse.json({ error: 'Məhsul tapılmadı' }, { status: 404 })

  const data: Record<string, unknown> = {}
  if (body?.name !== undefined) data.name = String(body.name).trim().slice(0, 140)
  if (body?.description !== undefined) data.description = String(body.description).slice(0, 800)
  if (body?.price !== undefined) data.price = Math.max(0.01, Math.round(Number(body.price) * 100) / 100)
  if (body?.stock !== undefined) data.stock = Math.max(0, Math.round(Number(body.stock) || 0))
  if (body?.active !== undefined) data.active = Boolean(body.active)
  if (body?.photo !== undefined) data.photo = imgVal(body.photo)

  const updated = await db.product.update({ where: { id }, data })
  return NextResponse.json({ product: updated })
}

export async function DELETE(req: NextRequest) {
  const me = await requireRole(req, ...SELLER_ROLES)
  if (!me) return NextResponse.json({ error: 'Məhsul satmaq yalnız satıcı və salon sahibi üçündür' }, { status: 403 })
  const id = req.nextUrl.searchParams.get('id') ?? ''
  const p = await db.product.findUnique({ where: { id } })
  if (!p || p.sellerId !== me.id) return NextResponse.json({ error: 'Məhsul tapılmadı' }, { status: 404 })
  // Sifarişi olan məhsul silinmir — sadəcə deaktiv edilir (tarixçə qorunur)
  const hasOrders = await db.shopOrder.count({ where: { productId: id } })
  if (hasOrders > 0) {
    await db.product.update({ where: { id }, data: { active: false } })
    return NextResponse.json({ ok: true, deactivated: true })
  }
  await db.product.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
