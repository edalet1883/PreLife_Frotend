// /api/gym/owner — SALON SAHİBİ paneli (role: "salon").
//   GET    — öz salonları (statusu, ekipmanları, antrenorları, sənədi ilə).
//   POST   — yeni salon yaradır (status: pending — admin onayı gözləyir).
//   PATCH  — öz salonunu yeniləyir (ad, ünvan, saatlar, şəkillər, qiymətlər, sənəd).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'

function parsePhotos(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((p) => typeof p === 'string')
    .filter((p) => p.startsWith('data:image/') || p.startsWith('/') || /^https?:\/\//.test(p))
    .slice(0, 6)
}

export async function GET(req: NextRequest) {
  const me = await requireRole(req, 'salon', 'admin')
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız salon sahibləri üçündür' }, { status: 403 })

  const salons = await db.gymSalon.findMany({
    where: { ownerId: me.id },
    orderBy: { createdAt: 'desc' },
    include: { equipment: true, trainers: true },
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
      documentUrl: s.documentUrl, // sənədi yalnız SAHİB görür (admin /api/admin/gyms-dən)
      status: s.status,
      rejectReason: s.rejectReason,
      equipment: s.equipment.map((e) => ({ id: e.id, name: e.name, qty: e.qty })),
      trainers: s.trainers.map((t) => ({ id: t.id, name: t.name, specialty: t.specialty, info: t.info, photo: t.photo, certificateUrl: t.certificateUrl, approved: t.approved })),
    })),
  })
}

export async function POST(req: NextRequest) {
  const me = await requireRole(req, 'salon', 'admin')
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız salon sahibləri üçündür' }, { status: 403 })

  const body = await req.json().catch(() => null)
  const name = String(body?.name ?? '').trim()
  const address = String(body?.address ?? '').trim()
  if (!name || !address) return NextResponse.json({ error: 'Salon adı və ünvan tələb olunur' }, { status: 400 })

  const doc = typeof body?.document === 'string' && body.document.startsWith('data:') ? body.document.slice(0, 3_000_000) : ''
  const salon = await db.gymSalon.create({
    data: {
      ownerId: me.id,
      name: name.slice(0, 120),
      address: address.slice(0, 300),
      city: String(body?.city ?? 'Bakı').slice(0, 60) || 'Bakı',
      workingHours: String(body?.workingHours ?? '').slice(0, 200),
      photos: JSON.stringify(parsePhotos(body?.photos)),
      priceDaily: Math.max(0, Number(body?.priceDaily) || 0),
      priceMonthly: Math.max(0, Number(body?.priceMonthly) || 0),
      priceYearly: Math.max(0, Number(body?.priceYearly) || 0),
      documentUrl: doc,
      status: 'pending', // admin onayı gözləyir
    },
  })

  // Bildiriş: yeni salon gözləyir → baş adminə lazımi siyahıda görünür
  return NextResponse.json({ salon: { id: salon.id, status: salon.status } }, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const me = await requireRole(req, 'salon', 'admin')
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız salon sahibləri üçündür' }, { status: 403 })

  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '')
  const salon = await db.gymSalon.findUnique({ where: { id } })
  if (!salon || salon.ownerId !== me.id) return NextResponse.json({ error: 'Salon tapılmadı' }, { status: 404 })

  const data: Record<string, unknown> = {}
  if (body?.name !== undefined) data.name = String(body.name).trim().slice(0, 120)
  if (body?.address !== undefined) data.address = String(body.address).trim().slice(0, 300)
  if (body?.city !== undefined) data.city = String(body.city).slice(0, 60)
  if (body?.workingHours !== undefined) data.workingHours = String(body.workingHours).slice(0, 200)
  if (body?.photos !== undefined) data.photos = JSON.stringify(parsePhotos(body.photos))
  if (body?.priceDaily !== undefined) data.priceDaily = Math.max(0, Number(body.priceDaily) || 0)
  if (body?.priceMonthly !== undefined) data.priceMonthly = Math.max(0, Number(body.priceMonthly) || 0)
  if (body?.priceYearly !== undefined) data.priceYearly = Math.max(0, Number(body.priceYearly) || 0)
  if (typeof body?.document === 'string' && body.document.startsWith('data:')) data.documentUrl = body.document.slice(0, 3_000_000)

  // Redaktə olanda yenidən onay tələb olunmur — yalnız mətn/şəkil/qiymət dəyişir.
  // Əgət SƏNƏD dəyişdirsə, statusu yenidən pending edirik (düzgün axın).
  if (data.documentUrl && salon.status === 'approved') data.status = 'pending'

  const updated = await db.gymSalon.update({ where: { id }, data })
  return NextResponse.json({ ok: true, salon: { id: updated.id, status: updated.status } })
}

export const dynamic = 'force-dynamic'
