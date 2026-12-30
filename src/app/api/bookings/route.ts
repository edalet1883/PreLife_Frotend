// POST /api/bookings — müştəri (giriş etmiş istifadəçi) yeni seans tələbi göndərir.
//   Gövdə: { profileId, date, time, topic, note?, format, isFirst? }
//   • Yalnız verified psixoloqdan bron almaq olar.
//   • Yalnız BOŞ saat seçilə bilər (təqvim slotu busy=false və ya seans yoxdur).
//   • Eyni (psixoloq, gün, saat)-a 2 aktiv seans düşə bilməz (unique + yoxlama).
//   • Qiymət bron anında profildən götürülür (ilk seans isFirst=true → firstPrice).
//   • Psixoloqa bildiriş gedir.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authUser } from '@/lib/auth'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export async function POST(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const profileId = String(body?.profileId ?? '')
  const date = String(body?.date ?? '')
  const time = String(body?.time ?? '')
  const topic = String(body?.topic ?? '').slice(0, 120)
  const note = body?.note ? String(body.note).slice(0, 500) : null
  const format = ['online', 'inperson'].includes(body?.format) ? body.format : 'online'
  const isFirst = Boolean(body?.isFirst)

  if (!profileId || !DATE_RE.test(date) || !TIME_RE.test(time) || !topic) {
    return NextResponse.json({ error: 'Tarix, saat və mövzu tələb olunur' }, { status: 400 })
  }

  const profile = await db.psyProfile.findUnique({ where: { id: profileId }, include: { user: true } })
  // ROL + DOĞRULAMA: yalnız aktiv rolu və admin onayı olan psixoloqdan bron alınır
  if (!profile || !profile.verified || profile.user.role !== 'psychologist') {
    return NextResponse.json({ error: 'Psixoloq hal-hazırda seans qəbul etmir' }, { status: 404 })
  }

  // Bu müştərinin bu psixoloqda əvvəlki seansı varmı? (ilk seans qiyməti üçün)
  const hadBefore = await db.session.findFirst({
    where: { clientId: me.id, psychologistId: profile.userId },
    select: { id: true },
  })
  const price = (isFirst || !hadBefore) ? profile.firstPrice : profile.price

  // Toqquşma yoxlaması: eyni psixoloq + gün + saat-da aktiv seans
  const clash = await db.session.findFirst({
    where: { psychologistId: profile.userId, date, time, status: { in: ['pending', 'accepted'] } },
  })
  if (clash) {
    return NextResponse.json({ error: 'Bu saat artıq doludur — başqa saat seçin' }, { status: 409 })
  }

  // Təqvim idarə olunurmu? Psixoloq həmin gün üçün HEÇ OLMAZA bir slot işarələyibsə
  // (boş / dolu / istirahət) — gün "idarə olunan" sayılır və bron YALNIZ açıq
  // (boş) işarələnmiş saatlarda mümkündür. Heç bir işarə yoxdursa — bütün saatlar açıq
  // sayılır (köhnə davranış qorunur).
  const slots = await db.calendarSlot.findMany({ where: { userId: profile.userId, date } })
  if (slots.length > 0) {
    const open = slots.find((s) => s.time === time && !s.busy)
    if (!open) {
      return NextResponse.json({ error: 'Bu saat psixoloqun təqvimində açıq deyil — boş saatlardan seçin' }, { status: 409 })
    }
  }

  const session = await db.session.create({
    data: {
      psychologistId: profile.userId,
      clientId: me.id,
      date, time, topic, note, format, price,
      status: 'pending',
    },
  })

  // Psixoloqa bildiriş
  await db.notification.create({
    data: {
      userId: profile.userId,
      title: 'Yeni seans tələbi',
      body: `${me.name} — ${date} ${time} · ${topic} · ${price} ₼${format === 'online' ? ' · online' : ''}`,
      sessionId: session.id,
    },
  }).catch(() => {})

  return NextResponse.json({ session }, { status: 201 })
}

export const dynamic = 'force-dynamic'
