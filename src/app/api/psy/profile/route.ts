// /api/psy/profile — psixoloqun ÖZ profili.
//   GET    — öz profilini + sənədlərinin siyahısını alır (yalnız özü).
//   PATCH  — öz profilini yeniləyir (yalnız özü).
//   Gövdə: PsyProfile sahələrinin istənilən alt dəsti.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requirePsychologist } from '@/lib/auth'

// Vergüllə sərbəst mətn gələn sahələr — təmizləyib qaytarır
const LIST_FIELDS = ['tags', 'methods', 'ageGroups', 'languages'] as const
const TEXT_FIELDS = ['about', 'education', 'certificates', 'address'] as const
const CHOICE_FIELDS: Record<string, string[]> = {
  therapyFormat: ['individual', 'couple', 'both'],
  sessionFormat: ['online', 'inperson', 'both'],
}

export async function GET(req: NextRequest) {
  const me = await requirePsychologist(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız psixoloqlar üçündür' }, { status: 403 })

  let profile = await db.psyProfile.findUnique({ where: { userId: me.id }, include: { docs: true } })
  if (!profile) {
    // Rol veriləndə profil yoxdursa — boş profil yaradılır
    profile = await db.psyProfile.create({ data: { userId: me.id }, include: { docs: true } })
  }
  return NextResponse.json({
    me,
    profile: {
      ...profile,
      // Sənəd məzmunu (base64) siyahıda göndərilmir — yalnız id/ad/ölçü
      docs: profile.docs.map((d) => ({ id: d.id, name: d.name, mime: d.mime, size: d.size, createdAt: d.createdAt })),
    },
  })
}

export async function PATCH(req: NextRequest) {
  const me = await requirePsychologist(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız psixoloqlar üçündür' }, { status: 403 })

  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Məlumat göndərilmədi' }, { status: 400 })

  const data: Record<string, string | number | null> = {}

  // Foto — /images/... yolu (alt qovluqlar daxil) VƏYA boş string (şəkli sil → baş hərflər avatarı)
  if (typeof body.photo === 'string') {
    const v = body.photo.trim()
    if (v === '') data.photo = ''
    else if (/^\/images\/[\w\/.-]+$/.test(v)) data.photo = v
  }
  if (typeof body.title === 'string' && body.title.trim()) data.title = body.title.trim().slice(0, 80)
  if (typeof body.price === 'number' && body.price >= 0 && body.price <= 2000) data.price = Math.round(body.price)
  if (typeof body.firstPrice === 'number' && body.firstPrice >= 0 && body.firstPrice <= 2000) data.firstPrice = Math.round(body.firstPrice)
  if (typeof body.durationMin === 'number' && body.durationMin >= 20 && body.durationMin <= 180) data.durationMin = Math.round(body.durationMin)
  if (typeof body.phone === 'string') {
    // Telefon User cədvəlindədir
    await db.user.update({ where: { id: me.id }, data: { phone: body.phone.slice(0, 30) } })
  }

  for (const f of LIST_FIELDS) {
    if (typeof body[f] === 'string') data[f] = (body[f] as string).split(',').map((s) => s.trim()).filter(Boolean).join(',').slice(0, 500)
  }
  for (const f of TEXT_FIELDS) {
    if (typeof body[f] === 'string') data[f] = (body[f] as string).slice(0, 2000)
  }
  for (const [f, allowed] of Object.entries(CHOICE_FIELDS)) {
    if (typeof body[f] === 'string' && allowed.includes(body[f])) data[f] = body[f]
  }
  for (const f of ['instagram', 'whatsapp', 'linkedin', 'youtube', 'web'] as const) {
    if (typeof body[f] === 'string') {
      const v = (body[f] as string).trim().slice(0, 300)
      // boş string → sahəni SİL (null); dolu dəyər → yenilə
      data[f] = v || null
    }
  }

  // Profil dəyişəndə verified-i sıfırlamırıq (admin bir dəfə onaylayır, redaktə azad olur)

  const where = { userId: me.id }
  const existing = await db.psyProfile.findUnique({ where })
  const profile = existing
    ? await db.psyProfile.update({ where, data })
    : await db.psyProfile.create({ data: { userId: me.id, ...data } })

  return NextResponse.json({ profile })
}

export const dynamic = 'force-dynamic'
