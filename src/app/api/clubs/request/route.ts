// /api/clubs/request — kuluba MÜRACİƏT / ayrılma (bölmə 7).
//   POST   { clubId }          — müraciət göndər.
//            QAYDALAR: kulub onaylanmalıdır; cinsiyyət qaydası profilə görə
//            yoxlanılır (qızlar/oğlanlar/hər kəs); kontenjan dolubsa QAPALI;
//            təkrar müraciət yoxdur (rejected/left/removed olsa yenidən müraciət ETMƏK OLAR).
//   DELETE ?clubId=            — ayrıl (yalnız onaylanmış iştirakçı).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authUser } from '@/lib/auth'

const GENDER_ERROR: Record<string, string> = {
  qizlar: 'Bu kulub yalnız qızlar üçündür',
  oglular: 'Bu kulub yalnız oğlanlar üçündür',
}

export async function POST(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const body = await req.json().catch(() => null)
  const clubId = String(body?.clubId ?? '')

  const club = await db.readingClub.findUnique({ where: { id: clubId }, include: { requests: true } })
  if (!club || club.status !== 'approved') {
    return NextResponse.json({ error: 'Kulub tapılmadı və ya hələ onaylanmayıb' }, { status: 404 })
  }

  // CİNSİYYƏT QAYDASI — profildə seçilir; uyğun olmayan müraciət GÖNDƏRİLƏ BİLMƏZ
  if (club.genderPolicy !== 'herkes') {
    const want = club.genderPolicy === 'qizlar' ? 'qadin' : 'kisi'
    if (me.gender !== want) {
      return NextResponse.json(
        { error: me.gender ? GENDER_ERROR[club.genderPolicy] : `${GENDER_ERROR[club.genderPolicy]} — əvvəlcə profildə cinsiyyətinizi seçin (Ayarlar)` },
        { status: 403 }
      )
    }
  }

  // Kontenjan dolubsa qeydiyyat QAPALIDIR
  const approved = club.requests.filter((r) => r.status === 'approved').length
  if (approved >= club.quota) {
    return NextResponse.json({ error: 'Kontenjan dolub — qeydiyyat bağlanıb' }, { status: 400 })
  }

  // Mövcud müraciət? (təsisçi özü admin-dir — təkrar göndərməz)
  const existing = await db.clubRequest.findUnique({ where: { clubId_userId: { clubId, userId: me.id } } })
  if (existing) {
    if (['pending', 'approved'].includes(existing.status)) {
      return NextResponse.json({ error: existing.status === 'pending' ? 'Müraciətiniz artıq gözləyir' : 'Siz artıq bu kulubdasınız' }, { status: 400 })
    }
    // rədd edilmiş/çıxmış/çıxarılmış — yenidən müraciət ETDİKDƏ pending olur
    await db.clubRequest.update({ where: { id: existing.id }, data: { status: 'pending', updatedAt: new Date() } })
  } else {
    await db.clubRequest.create({ data: { clubId, userId: me.id, status: 'pending' } })
  }

  // Təsisçiyə bildiriş
  await db.notification.create({
    data: {
      userId: club.founderId,
      title: 'Yeni kulub müraciəti',
      body: `${me.name} — "${club.title}" kulubuna qoşulmaq istəyir. Panelinizdə qəbul edin.`,
    },
  }).catch(() => {})

  return NextResponse.json({ ok: true, status: 'pending' }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const clubId = req.nextUrl.searchParams.get('clubId') ?? ''

  const req_ = await db.clubRequest.findUnique({ where: { clubId_userId: { clubId, userId: me.id } } })
  if (!req_ || !['pending', 'approved'].includes(req_.status)) {
    return NextResponse.json({ error: 'Siz bu kulubda deyilsiniz' }, { status: 400 })
  }
  await db.clubRequest.update({ where: { id: req_.id }, data: { status: 'left', updatedAt: new Date() } })

  const club = await db.readingClub.findUnique({ where: { id: clubId } })
  if (club) {
    await db.notification.create({
      data: { userId: club.founderId, title: 'İştirakçı ayrıldı', body: `${me.name} — "${club.title}" kulubundan ayrıldı.` },
    }).catch(() => {})
  }
  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
