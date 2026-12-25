// /api/places — OXU MƏKANLARI (bölmə 8) — İCTİMAİ siyahı.
//   GET ?city=&district= — yalnız ONAYLANMIŞ məkanlar (şəhər/rayon filtri ilə).
//   Hər məkanda orada keçirilən ONAYLANMIŞ kulub görüşləri də göstərilir.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const AMENITY_LABEL: Record<string, string> = {
  'sessiz-alan': 'Sessiz alan',
  wifi: 'Wi-Fi',
  priz: 'Priz',
  'cay-kahve': 'Çay-kahve',
}

export async function GET(req: NextRequest) {
  const city = (req.nextUrl.searchParams.get('city') ?? '').trim().toLowerCase()
  const district = (req.nextUrl.searchParams.get('district') ?? '').trim().toLowerCase()

  const places = await db.readingPlace.findMany({
    where: {
      status: 'approved',
      ...(city ? { city: { contains: city } } : {}),
      ...(district ? { district: { contains: district } } : {}),
    },
    orderBy: { createdAt: 'desc' },
    include: { owner: { select: { name: true } } },
    take: 100,
  })

  // Bu məkanlarda keçirilən onaylanmış kulub görüşləri
  const placeIds = places.map((p) => p.id)
  const clubs = placeIds.length
    ? await db.readingClub.findMany({
        where: { status: 'approved', placeId: { in: placeIds } },
        orderBy: { date: 'asc' },
        select: { id: true, title: true, date: true, time: true, topic: true, placeId: true },
      })
    : []

  return NextResponse.json({
    places: places.map((p) => ({
      id: p.id, name: p.name, address: p.address, city: p.city, district: p.district,
      workingHours: p.workingHours, photos: JSON.parse(p.photos || '[]') as string[],
      mapUrl: p.mapUrl,
      amenities: (JSON.parse(p.amenities || '[]') as string[]).map((a) => AMENITY_LABEL[a] ?? a),
      entryType: p.entryType, entryPrice: p.entryPrice, phone: p.phone, social: p.social,
      owner: p.owner.name,
      clubs: clubs.filter((c) => c.placeId === p.id),
    })),
  })
}

export const dynamic = 'force-dynamic'
