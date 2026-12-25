// /api/diet/profile — dietoloqun ÖZ profili (psixoloq panelindəki kimi).
//   GET    — öz profilini + sənəd siyahısı (yalnız özü; rol dietoloq).
//   PATCH  — öz profilini yeniləyir. Fərq: yaş qrupu/terapi üsulları YERİNƏ
//            "expertise" (kilo vermə, kilo alma, sporcu beslenmesi, çocuk beslenmesi).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireDietitian } from '@/lib/auth'
import { EXPERTISE_OPTIONS } from '@/lib/diet'

const TEXT_FIELDS = ['about', 'education', 'certificates', 'address'] as const
const CHOICE_FIELDS: Record<string, string[]> = {
  sessionFormat: ['online', 'inperson', 'both'],
}
const VALID_EXPERTISE = EXPERTISE_OPTIONS.map((e) => e.key as string)

export async function GET(req: NextRequest) {
  const me = await requireDietitian(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız dietoloqlar üçündür' }, { status: 403 })

  let profile = await db.dietProfile.findUnique({ where: { userId: me.id }, include: { docs: true } })
  if (!profile) {
    // Rol veriləndə profil yoxdursa — boş profil yaradılır
    profile = await db.dietProfile.create({ data: { userId: me.id }, include: { docs: true } })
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
  const me = await requireDietitian(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız dietoloqlar üçündür' }, { status: 403 })

  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Məlumat göndərilmədi' }, { status: 400 })

  const data: Record<string, string | number | null> = {}

  // Foto — /images/... yolu VƏYA boş string (baş hərflər avatarı)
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

  // Uzmanlıq — ancaq bilinən açar sözlər (vergüllə)
  if (typeof body.expertise === 'string') {
    const keys = body.expertise.split(',').map((s) => s.trim()).filter(Boolean)
    data.expertise = keys.filter((k) => VALID_EXPERTISE.includes(k)).join(',').slice(0, 200)
  }
  if (typeof body.languages === 'string') {
    data.languages = (body.languages as string).split(',').map((s) => s.trim()).filter(Boolean).join(',').slice(0, 500)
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
      data[f] = v || null
    }
  }

  const where = { userId: me.id }
  const existing = await db.dietProfile.findUnique({ where })
  const profile = existing
    ? await db.dietProfile.update({ where, data })
    : await db.dietProfile.create({ data: { userId: me.id, ...data } })

  return NextResponse.json({ profile })
}

export const dynamic = 'force-dynamic'
