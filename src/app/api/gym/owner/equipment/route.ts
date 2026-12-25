// /api/gym/owner/equipment — salon sahibi üçün EKİPMAN idarəsi.
//   POST   { salonId, name, qty }     — əlavə
//   PATCH  { id, name?, qty? }         — redaktə
//   DELETE ?id=                        — sil
// Yalnız ÖZ salonuna aid ekipmanlara toxunmaq olar.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const me = await requireRole(req, 'salon', 'admin')
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız salon sahibləri üçündür' }, { status: 403 })
  const body = await req.json().catch(() => null)
  const salonId = String(body?.salonId ?? '')
  const name = String(body?.name ?? '').trim()
  if (!salonId || !name) return NextResponse.json({ error: 'Salon və ekipman adı tələb olunur' }, { status: 400 })

  const salon = await db.gymSalon.findUnique({ where: { id: salonId } })
  if (!salon || salon.ownerId !== me.id) return NextResponse.json({ error: 'Salon tapılmadı' }, { status: 404 })

  const eq = await db.salonEquipment.create({
    data: { salonId, name: name.slice(0, 120), qty: Math.max(1, Math.round(Number(body?.qty) || 1)) },
  })
  return NextResponse.json({ equipment: eq }, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const me = await requireRole(req, 'salon', 'admin')
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız salon sahibləri üçündür' }, { status: 403 })
  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '')
  const eq = await db.salonEquipment.findUnique({ where: { id }, include: { salon: true } })
  if (!eq || eq.salon.ownerId !== me.id) return NextResponse.json({ error: 'Ekipman tapılmadı' }, { status: 404 })

  const data: Record<string, unknown> = {}
  if (body?.name !== undefined) data.name = String(body.name).trim().slice(0, 120)
  if (body?.qty !== undefined) data.qty = Math.max(1, Math.round(Number(body.qty) || 1))
  const updated = await db.salonEquipment.update({ where: { id }, data })
  return NextResponse.json({ equipment: updated })
}

export async function DELETE(req: NextRequest) {
  const me = await requireRole(req, 'salon', 'admin')
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız salon sahibləri üçündür' }, { status: 403 })
  const id = req.nextUrl.searchParams.get('id') ?? ''
  const eq = await db.salonEquipment.findUnique({ where: { id }, include: { salon: true } })
  if (!eq || eq.salon.ownerId !== me.id) return NextResponse.json({ error: 'Ekipman tapılmadı' }, { status: 404 })
  await db.salonEquipment.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
