// /api/admin/places — BAŞ ADMİN: oxu məkanı onayları.
//   GET   — bütün məkanlar (statusları ilə).
//   PATCH { id, status: 'approved'|'rejected'|'pending', rejectReason? } — onay/rədd.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const me = await requireAdmin(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız baş admin üçündür' }, { status: 403 })

  const places = await db.readingPlace.findMany({
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    include: { owner: { select: { id: true, name: true, email: true } } },
  })

  return NextResponse.json({
    places: places.map((p) => ({
      id: p.id, name: p.name, address: p.address, city: p.city, district: p.district,
      workingHours: p.workingHours, photos: JSON.parse(p.photos || '[]') as string[],
      mapUrl: p.mapUrl, amenities: JSON.parse(p.amenities || '[]') as string[],
      entryType: p.entryType, entryPrice: p.entryPrice, phone: p.phone, social: p.social,
      status: p.status, rejectReason: p.rejectReason, owner: p.owner,
    })),
  })
}

export async function PATCH(req: NextRequest) {
  const me = await requireAdmin(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız baş admin üçündür' }, { status: 403 })

  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '')
  const status = String(body?.status ?? '')
  if (!id || !['approved', 'rejected', 'pending'].includes(status)) {
    return NextResponse.json({ error: 'id və status (approved/rejected) tələb olunur' }, { status: 400 })
  }
  const place = await db.readingPlace.findUnique({ where: { id } })
  if (!place) return NextResponse.json({ error: 'Məkan tapılmadı' }, { status: 404 })

  await db.readingPlace.update({
    where: { id },
    data: { status, rejectReason: status === 'rejected' ? String(body?.rejectReason ?? '').slice(0, 300) : '' },
  })

  await db.notification.create({
    data: {
      userId: place.ownerId,
      title: status === 'approved' ? 'Məkanınız təsdiqləndi ✓' : status === 'rejected' ? 'Məkanınız rədd edildi' : 'Məkan yenidən baxışdadır',
      body: status === 'approved'
        ? `"${place.name}" artıq "Oxu məkanları" bölməsində görünür.`
        : status === 'rejected'
          ? `"${place.name}" rədd edildi${body?.rejectReason ? `: ${String(body.rejectReason).slice(0, 200)}` : ''}.`
          : `"${place.name}" yenidən onay gözləyir.`,
    },
  }).catch(() => {})

  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
