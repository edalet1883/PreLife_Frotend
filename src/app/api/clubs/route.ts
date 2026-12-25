// /api/clubs — OXU KULUBU / OXU DAİRƏSİ (bölmə 7) — ictimai siyahı + yaratma.
//   GET  — yalnız ONAYLANMIŞ kulublar; filtrlər: ?topic=&genre=&placeId=
//         + hər kulubda iştirakçı sayı, kontenjan dolubmu, MƏNİM müraciətim.
//   POST — "Oxu kulubu yarat" — HƏR istifadəçi yarada bilər.
//         Ad, mövzu, tür, kimlərə tövsiyə, kitab, tarix, saat, yer VƏ YA online
//         link, kontenjan, iştirak (hamı/qızlar/oğlanlar).
//         Status: pending — baş admin VEYA yarım admin onaylamadan görünməz.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authUser } from '@/lib/auth'

const GENDER_POLICY: Record<string, string> = {
  herkes: 'Hamı üçün',
  qizlar: 'Yalnız qızlar',
  oglular: 'Yalnız oğlanlar',
}

export async function GET(req: NextRequest) {
  const me = await authUser(req)
  const topic = (req.nextUrl.searchParams.get('topic') ?? '').trim().toLowerCase()
  const genre = (req.nextUrl.searchParams.get('genre') ?? '').trim().toLowerCase()
  const placeId = req.nextUrl.searchParams.get('placeId') ?? ''

  const clubs = await db.readingClub.findMany({
    where: {
      status: 'approved',
      ...(topic ? { topic: { contains: topic } } : {}),
      ...(genre ? { genre: { contains: genre } } : {}),
      ...(placeId ? { placeId } : {}),
    },
    orderBy: { createdAt: 'desc' },
    include: {
      founder: { select: { id: true, name: true } },
      requests: { select: { userId: true, status: true } },
    },
    take: 100,
  })

  return NextResponse.json({
    clubs: clubs.map((c) => {
      const approved = c.requests.filter((r) => r.status === 'approved')
      const mine = me ? c.requests.find((r) => r.userId === me.id) : undefined
      return {
        id: c.id,
        title: c.title,
        topic: c.topic,
        genre: c.genre,
        recommendedFor: c.recommendedFor,
        bookTitle: c.bookTitle,
        date: c.date,
        time: c.time,
        isOnline: c.isOnline,
        onlineLink: c.onlineLink,
        placeText: c.placeText,
        placeId: c.placeId,
        quota: c.quota,
        genderPolicy: c.genderPolicy,
        genderPolicyLabel: GENDER_POLICY[c.genderPolicy] ?? 'Hamı üçün',
        founder: c.founder.name,
        participants: approved.length,
        full: approved.length >= c.quota, // kontenjan dolubsa qeydiyyat QAPALIDIR
        myStatus: mine?.status ?? null, // pending|approved|rejected|left|removed
      }
    }),
  })
}

export async function POST(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const body = await req.json().catch(() => null)

  const title = String(body?.title ?? '').trim()
  const topic = String(body?.topic ?? '').trim()
  const genre = String(body?.genre ?? '').trim()
  const date = String(body?.date ?? '')
  const time = String(body?.time ?? '')
  const quota = Math.round(Number(body?.quota) || 0)
  const genderPolicy = ['herkes', 'qizlar', 'oglular'].includes(String(body?.genderPolicy)) ? String(body?.genderPolicy) : 'herkes'
  const isOnline = Boolean(body?.isOnline)

  if (!title || !topic || !genre) return NextResponse.json({ error: 'Ad, mövzu və tür tələb olunur' }, { status: 400 })
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
    return NextResponse.json({ error: 'Tarix (YYYY-MM-DD) və saat (HH:MM) tələb olunur' }, { status: 400 })
  }
  if (quota < 2 || quota > 200) return NextResponse.json({ error: 'Kontenjan 2–200 arasında olmalıdır' }, { status: 400 })
  if (!isOnline && !String(body?.placeText ?? '').trim()) {
    return NextResponse.json({ error: 'Görüş yerini yazın və ya online link seçin' }, { status: 400 })
  }
  if (isOnline && !/^https?:\/\//.test(String(body?.onlineLink ?? ''))) {
    return NextResponse.json({ error: 'Online görüş üçün düzgün link tələb olunur' }, { status: 400 })
  }
  // Əlaqələndirilmiş məkan yalnız ONAYLANMIŞ məkanlardan seçilə bilər
  let placeId: string | null = null
  if (body?.placeId) {
    const place = await db.readingPlace.findUnique({ where: { id: String(body.placeId) } })
    if (place && place.status === 'approved') placeId = place.id
  }

  const club = await db.readingClub.create({
    data: {
      founderId: me.id,
      title: title.slice(0, 140), topic: topic.slice(0, 80), genre: genre.slice(0, 80),
      recommendedFor: String(body?.recommendedFor ?? '').slice(0, 200),
      bookTitle: String(body?.bookTitle ?? '').slice(0, 200),
      date, time, isOnline,
      onlineLink: isOnline ? String(body?.onlineLink).slice(0, 400) : '',
      placeText: isOnline ? '' : String(body?.placeText ?? '').slice(0, 300),
      placeId,
      quota, genderPolicy,
      status: 'pending', // baş admin / yarım admin onayı gözləyir
    },
  })

  // Təsisçinin öz hesabı — paneldə görsün (iştirakı avtomatik qəbul sayılır)
  await db.clubRequest.create({ data: { clubId: club.id, userId: me.id, status: 'approved' } }).catch(() => {})

  return NextResponse.json({ club: { id: club.id, status: club.status } }, { status: 201 })
}

export const dynamic = 'force-dynamic'
