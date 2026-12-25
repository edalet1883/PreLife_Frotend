// /api/gym/owner/trainers — ANTRENÖR idarəsi (ayrı girişləri YOXDUR).
//   POST   { salonId, name, specialty?, info?, photo?, certificateUrl? } — əlavə
//   PATCH  { id, name?, specialty?, info?, photo?, certificateUrl?, approved? } — redaktə
//   DELETE ?id= — çıxarış
// QAYDA: onaysız antrenör ictimai siyahıda görünməz; sertifikatı yalnız
// sahib (burada) və baş admin (/api/admin/gyms) görür.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'

function dataOr(value: unknown, max: number): string {
  const s = String(value ?? '')
  return s.startsWith('data:') ? s.slice(0, max) : ''
}

export async function POST(req: NextRequest) {
  const me = await requireRole(req, 'salon', 'admin')
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız salon sahibləri üçündür' }, { status: 403 })
  const body = await req.json().catch(() => null)
  const salonId = String(body?.salonId ?? '')
  const name = String(body?.name ?? '').trim()
  if (!salonId || !name) return NextResponse.json({ error: 'Salon və antrenor adı tələb olunur' }, { status: 400 })

  const salon = await db.gymSalon.findUnique({ where: { id: salonId } })
  if (!salon || salon.ownerId !== me.id) return NextResponse.json({ error: 'Salon tapılmadı' }, { status: 404 })

  const cert = dataOr(body?.certificateUrl, 3_000_000)
  const t = await db.salonTrainer.create({
    data: {
      salonId,
      name: name.slice(0, 120),
      specialty: String(body?.specialty ?? '').slice(0, 120),
      info: String(body?.info ?? '').slice(0, 500),
      photo: dataOr(body?.photo, 1_500_000),
      certificateUrl: cert,
      approved: false, // həmişə onaysız başlayır — sahib sertifikatı yoxlayıb onaylayır
    },
  })
  return NextResponse.json({ trainer: t }, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const me = await requireRole(req, 'salon', 'admin')
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız salon sahibləri üçündür' }, { status: 403 })
  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '')
  const t = await db.salonTrainer.findUnique({ where: { id }, include: { salon: true } })
  if (!t || t.salon.ownerId !== me.id) return NextResponse.json({ error: 'Antrenor tapılmadı' }, { status: 404 })

  const data: Record<string, unknown> = {}
  if (body?.name !== undefined) data.name = String(body.name).trim().slice(0, 120)
  if (body?.specialty !== undefined) data.specialty = String(body.specialty).slice(0, 120)
  if (body?.info !== undefined) data.info = String(body.info).slice(0, 500)
  if (body?.photo !== undefined) data.photo = dataOr(body.photo, 1_500_000)
  if (body?.certificateUrl !== undefined) data.certificateUrl = dataOr(body.certificateUrl, 3_000_000)
  // Sertifikat dəyişdirsə, onay avtomatik geri alınır (yenidən yoxlanılsın)
  if (data.certificateUrl !== undefined && data.certificateUrl !== t.certificateUrl) data.approved = false
  if (body?.approved !== undefined) data.approved = Boolean(body.approved)

  const updated = await db.salonTrainer.update({ where: { id }, data })
  return NextResponse.json({ trainer: updated })
}

export async function DELETE(req: NextRequest) {
  const me = await requireRole(req, 'salon', 'admin')
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız salon sahibləri üçündür' }, { status: 403 })
  const id = req.nextUrl.searchParams.get('id') ?? ''
  const t = await db.salonTrainer.findUnique({ where: { id }, include: { salon: true } })
  if (!t || t.salon.ownerId !== me.id) return NextResponse.json({ error: 'Antrenor tapılmadı' }, { status: 404 })
  await db.salonTrainer.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
