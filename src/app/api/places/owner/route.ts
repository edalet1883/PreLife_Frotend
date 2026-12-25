// /api/places/owner — OXU MƏKÂNI SAHİBİ paneli (role: "mekan").
//   GET    — öz məkanları (bütün statuslar).
//   POST   — məkan əlavə (pending — admin onayı gözləyir). Ad, ünvan, şəhər, rayon,
//            çalışma saatları, fotoğraflar, harita, imkânlar, ücretsiz/ücretli,
//            telefon, sosial media.
//   PATCH  — redaktə.
//   DELETE — sil.
// QAYDA: baş admin onaylamadan məkan ictimai siyahıda görünməz.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'

const AMENITIES = ['sessiz-alan', 'wifi', 'priz', 'cay-kahve']

function parseList(raw: unknown, allowed?: string[]): string[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((x) => typeof x === 'string')
    .filter((x) => !allowed || allowed.includes(x))
    .slice(0, 10)
}

function placeOut(p: { id: string; name: string; address: string; city: string; district: string; workingHours: string; photos: string; mapUrl: string; amenities: string; entryType: string; entryPrice: number; phone: string; social: string; status: string; rejectReason: string }) {
  return {
    id: p.id, name: p.name, address: p.address, city: p.city, district: p.district,
    workingHours: p.workingHours, photos: JSON.parse(p.photos || '[]') as string[],
    mapUrl: p.mapUrl, amenities: JSON.parse(p.amenities || '[]') as string[],
    entryType: p.entryType, entryPrice: p.entryPrice, phone: p.phone, social: p.social,
    status: p.status, rejectReason: p.rejectReason,
  }
}

export async function GET(req: NextRequest) {
  const me = await requireRole(req, 'mekan', 'admin')
  if (!me) return NextResponse.json({ error: 'Bu bölmə məkan sahibləri üçündür' }, { status: 403 })
  const places = await db.readingPlace.findMany({ where: { ownerId: me.id }, orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ places: places.map(placeOut) })
}

export async function POST(req: NextRequest) {
  const me = await requireRole(req, 'mekan', 'admin')
  if (!me) return NextResponse.json({ error: 'Bu bölmə məkan sahibləri üçündür' }, { status: 403 })
  const body = await req.json().catch(() => null)

  const name = String(body?.name ?? '').trim()
  const address = String(body?.address ?? '').trim()
  const city = String(body?.city ?? '').trim()
  const district = String(body?.district ?? '').trim()
  if (!name || !address || !city || !district) {
    return NextResponse.json({ error: 'Ad, ünvan, şəhər və rayon tələb olunur' }, { status: 400 })
  }

  const entryType = body?.entryType === 'pultli' ? 'pultli' : 'pulsuz'
  const p = await db.readingPlace.create({
    data: {
      ownerId: me.id,
      name: name.slice(0, 140), address: address.slice(0, 300),
      city: city.slice(0, 60), district: district.slice(0, 60),
      workingHours: String(body?.workingHours ?? '').slice(0, 200),
      photos: JSON.stringify(parseList(body?.photos)),
      mapUrl: /^https?:\/\//.test(String(body?.mapUrl ?? '')) ? String(body.mapUrl).slice(0, 500) : '',
      amenities: JSON.stringify(parseList(body?.amenities, AMENITIES)),
      entryType,
      entryPrice: entryType === 'pultli' ? Math.max(0, Number(body?.entryPrice) || 0) : 0,
      phone: String(body?.phone ?? '').slice(0, 30),
      social: /^https?:\/\//.test(String(body?.social ?? '')) ? String(body.social).slice(0, 300) : '',
      status: 'pending', // admin onayı gözləyir
    },
  })
  return NextResponse.json({ place: { id: p.id, status: p.status } }, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const me = await requireRole(req, 'mekan', 'admin')
  if (!me) return NextResponse.json({ error: 'Bu bölmə məkan sahibləri üçündür' }, { status: 403 })
  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '')
  const place = await db.readingPlace.findUnique({ where: { id } })
  if (!place || place.ownerId !== me.id) return NextResponse.json({ error: 'Məkan tapılmadı' }, { status: 404 })

  const data: Record<string, unknown> = {}
  if (body?.name !== undefined) data.name = String(body.name).trim().slice(0, 140)
  if (body?.address !== undefined) data.address = String(body.address).trim().slice(0, 300)
  if (body?.city !== undefined) data.city = String(body.city).trim().slice(0, 60)
  if (body?.district !== undefined) data.district = String(body.district).trim().slice(0, 60)
  if (body?.workingHours !== undefined) data.workingHours = String(body.workingHours).slice(0, 200)
  if (body?.photos !== undefined) data.photos = JSON.stringify(parseList(body.photos))
  if (body?.mapUrl !== undefined) data.mapUrl = /^https?:\/\//.test(String(body.mapUrl)) ? String(body.mapUrl).slice(0, 500) : ''
  if (body?.amenities !== undefined) data.amenities = JSON.stringify(parseList(body.amenities, AMENITIES))
  if (body?.entryType !== undefined) {
    data.entryType = body.entryType === 'pultli' ? 'pultli' : 'pulsuz'
    if (data.entryType === 'pulsuz') data.entryPrice = 0
  }
  if (body?.entryPrice !== undefined && (data.entryType ?? place.entryType) === 'pultli') data.entryPrice = Math.max(0, Number(body.entryPrice) || 0)
  if (body?.phone !== undefined) data.phone = String(body.phone).slice(0, 30)
  if (body?.social !== undefined) data.social = /^https?:\/\//.test(String(body.social)) ? String(body.social).slice(0, 300) : ''

  const updated = await db.readingPlace.update({ where: { id }, data })
  return NextResponse.json({ ok: true, place: placeOut(updated) })
}

export async function DELETE(req: NextRequest) {
  const me = await requireRole(req, 'mekan', 'admin')
  if (!me) return NextResponse.json({ error: 'Bu bölmə məkan sahibləri üçündür' }, { status: 403 })
  const id = req.nextUrl.searchParams.get('id') ?? ''
  const place = await db.readingPlace.findUnique({ where: { id } })
  if (!place || place.ownerId !== me.id) return NextResponse.json({ error: 'Məkan tapılmadı' }, { status: 404 })
  // Əlaqələndirilmiş kulubların placeId-ni təmizlə (kulub qalır, məkan silinir)
  await db.readingClub.updateMany({ where: { placeId: id }, data: { placeId: null } })
  await db.readingPlace.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
