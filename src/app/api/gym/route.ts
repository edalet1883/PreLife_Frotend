// /api/gym — İCTİMAİ siyahı: yalnız BAŞ ADMİN ONAYLAMIŞ salonlar.
// Sertifikat sənədləri BURADA HEÇ VAXT göndərilmir (yalnız sahib + baş admin görür).
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  const salons = await db.gymSalon.findMany({
    where: { status: 'approved' },
    orderBy: { createdAt: 'desc' },
    include: {
      owner: { select: { id: true, name: true } },
      equipment: true,
      trainers: { where: { approved: true } },
    },
    take: 100,
  })

  return NextResponse.json({
    salons: salons.map((s) => ({
      id: s.id,
      name: s.name,
      address: s.address,
      city: s.city,
      workingHours: s.workingHours,
      photos: JSON.parse(s.photos || '[]') as string[],
      prices: { daily: s.priceDaily, monthly: s.priceMonthly, yearly: s.priceYearly },
      owner: s.owner.name,
      equipment: s.equipment.map((e) => ({ id: e.id, name: e.name, qty: e.qty })),
      // Onaysız antrenör siyahıda YOXDUR; sertifikat linki də YOXDUR
      trainers: s.trainers.map((t) => ({ id: t.id, name: t.name, specialty: t.specialty, info: t.info, photo: t.photo })),
    })),
  })
}

export const dynamic = 'force-dynamic'
