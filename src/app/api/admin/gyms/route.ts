// /api/admin/gyms — BAŞ ADMİN: salon onayları + işletme sənədləri + antrenor sertifikatları.
//   GET   — bütün salonlar (statusları ilə; documentUrl + antrenor sertifikatları DAHİL —
//           "işletme sənədini və sertifikatı yalnız sahib və baş admin görür")
//   PATCH { id, status: 'approved'|'rejected', rejectReason? } — onay / rədd.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const me = await requireAdmin(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız baş admin üçündür' }, { status: 403 })

  const salons = await db.gymSalon.findMany({
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    include: {
      owner: { select: { id: true, name: true, email: true } },
      equipment: true,
      trainers: true,
    },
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
      documentUrl: s.documentUrl,
      status: s.status,
      rejectReason: s.rejectReason,
      owner: s.owner,
      equipmentCount: s.equipment.length,
      trainers: s.trainers.map((t) => ({ id: t.id, name: t.name, specialty: t.specialty, certificateUrl: t.certificateUrl, approved: t.approved })),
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
  const salon = await db.gymSalon.findUnique({ where: { id }, include: { owner: true } })
  if (!salon) return NextResponse.json({ error: 'Salon tapılmadı' }, { status: 404 })

  const updated = await db.gymSalon.update({
    where: { id },
    data: { status, rejectReason: status === 'rejected' ? String(body?.rejectReason ?? '').slice(0, 300) : '' },
  })

  await db.notification.create({
    data: {
      userId: salon.ownerId,
      title: status === 'approved' ? 'Salonunuz təsdiqləndi ✓' : status === 'rejected' ? 'Salonunuz rədd edildi' : 'Salon yenidən baxışdadır',
      body: status === 'approved'
        ? `"${salon.name}" artıq "Zallar" bölməsində görünür.`
        : status === 'rejected'
          ? `"${salon.name}" rədd edildi${body?.rejectReason ? `: ${String(body.rejectReason).slice(0, 200)}` : ''} — məlumatları düzəldib yenidən göndərin.`
          : `"${salon.name}" yenidən onay gözləyir.`,
    },
  }).catch(() => {})

  return NextResponse.json({ ok: true, salon: { id: updated.id, status: updated.status } })
}

export const dynamic = 'force-dynamic'
