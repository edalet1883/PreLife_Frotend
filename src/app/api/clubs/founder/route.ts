// /api/clubs/founder — TƏSİSÇİ paneli (bölmə 7).
//   Yalnız kulub ONAYLANANDAN sonra panel açılır; gözləyən kulub üçün "gözləyir" görünür.
//   GET ?clubId=  — müraciətlər + iştirakçılar (yalnız ÖZ kulubu).
//   PATCH        — { clubId, requestId, action: 'approve' | 'reject' }
//                  approve: kontenjan dolubsa qəbul EDİLMƏZ.
//   DELETE ?clubId=&requestId= — iştirakçını ÇIXAR (remove).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authUser } from '@/lib/auth'

async function myClub(userId: string, clubId: string) {
  const club = await db.readingClub.findUnique({ where: { id: clubId } })
  if (!club || club.founderId !== userId) return null
  return club
}

export async function GET(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const clubId = req.nextUrl.searchParams.get('clubId') ?? ''
  const club = await myClub(me.id, clubId)
  if (!club) return NextResponse.json({ error: 'Kulub tapılmadı' }, { status: 404 })

  const requests = await db.clubRequest.findMany({
    where: { clubId },
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    include: { user: { select: { id: true, name: true, email: true, gender: true } } },
  })

  const approved = requests.filter((r) => r.status === 'approved')
  return NextResponse.json({
    club: {
      id: club.id, title: club.title, status: club.status, quota: club.quota,
      genderPolicy: club.genderPolicy, date: club.date, time: club.time,
    },
    pending: requests.filter((r) => r.status === 'pending').map((r) => ({
      id: r.id, user: r.user, createdAt: r.createdAt, status: r.status,
    })),
    participants: approved.map((r) => ({
      id: r.id, user: r.user, createdAt: r.createdAt, status: r.status,
    })),
    full: approved.length >= club.quota,
  })
}

export async function PATCH(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const body = await req.json().catch(() => null)
  const clubId = String(body?.clubId ?? '')
  const requestId = String(body?.requestId ?? '')
  const action = String(body?.action ?? '')

  const club = await myClub(me.id, clubId)
  if (!club) return NextResponse.json({ error: 'Kulub tapılmadı' }, { status: 404 })
  if (club.status !== 'approved') {
    return NextResponse.json({ error: 'Kulub hələ onaylanmayıb — panel onaydan sonra açılır' }, { status: 400 })
  }

  const req_ = await db.clubRequest.findUnique({ where: { id: requestId }, include: { user: true } })
  if (!req_ || req_.clubId !== clubId) return NextResponse.json({ error: 'Müraciət tapılmadı' }, { status: 404 })

  if (action === 'approve') {
    if (req_.status === 'approved') return NextResponse.json({ error: 'Artıq qəbul edilib' }, { status: 400 })
    const approvedCount = await db.clubRequest.count({ where: { clubId, status: 'approved' } })
    if (approvedCount >= club.quota) {
      return NextResponse.json({ error: 'Kontenjan dolub — əvvəlcə yer açın' }, { status: 400 })
    }
    await db.clubRequest.update({ where: { id: requestId }, data: { status: 'approved', updatedAt: new Date() } })
    await db.notification.create({
      data: { userId: req_.userId, title: 'Müraciətin qəbul edildi 🎉', body: `"${club.title}" kulubuna xoş gəldiniz! Görüş: ${club.date} ${club.time}.` },
    }).catch(() => {})
    return NextResponse.json({ ok: true })
  }

  if (action === 'reject') {
    await db.clubRequest.update({ where: { id: requestId }, data: { status: 'rejected', updatedAt: new Date() } })
    await db.notification.create({
      data: { userId: req_.userId, title: 'Müraciət rədd edildi', body: `"${club.title}" kulubuna müraciətiniz bu dəfə qəbul olunmadı.` },
    }).catch(() => {})
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Əməliyyat yanlışdır (approve/reject)' }, { status: 400 })
}

export async function DELETE(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const clubId = req.nextUrl.searchParams.get('clubId') ?? ''
  const requestId = req.nextUrl.searchParams.get('requestId') ?? ''

  const club = await myClub(me.id, clubId)
  if (!club) return NextResponse.json({ error: 'Kulub tapılmadı' }, { status: 404 })
  const req_ = await db.clubRequest.findUnique({ where: { id: requestId } })
  if (!req_ || req_.clubId !== clubId || req_.userId === me.id) {
    return NextResponse.json({ error: 'İştirakçı tapılmadı (təsisçi çıxarıla bilməz)' }, { status: 404 })
  }

  await db.clubRequest.update({ where: { id: requestId }, data: { status: 'removed', updatedAt: new Date() } })
  await db.notification.create({
    data: { userId: req_.userId, title: 'Kulubdan çıxarıldınız', body: `"${club.title}" kulubundan çıxarıldınız.` },
  }).catch(() => {})
  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
