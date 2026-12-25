// /api/clubs/mine — MƏNİM kulublarım (təsisçi) + MƏNİM müraciətlərim.
//   GET — { founded: [...], joined: [...] }
//   Təsisçi panelinə yalnız ONAYLANMIŞ kulub üçün giriş açılır; gözləyən
//   kulublar "gözləyir" statusu ilə göstərilir.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })

  const founded = await db.readingClub.findMany({
    where: { founderId: me.id },
    orderBy: { createdAt: 'desc' },
    include: { requests: { select: { userId: true, status: true } } },
  })

  const joinedRaw = await db.clubRequest.findMany({
    where: { userId: me.id },
    orderBy: { updatedAt: 'desc' },
    include: { club: { include: { founder: { select: { name: true } } } } },
    take: 50,
  })

  return NextResponse.json({
    founded: founded.map((c) => {
      const approved = c.requests.filter((r) => r.status === 'approved').length
      const pending = c.requests.filter((r) => r.status === 'pending').length
      return {
        id: c.id, title: c.title, topic: c.topic, genre: c.genre, date: c.date, time: c.time,
        status: c.status, rejectReason: c.rejectReason, quota: c.quota,
        genderPolicy: c.genderPolicy, isOnline: c.isOnline, onlineLink: c.onlineLink, placeText: c.placeText,
        participants: approved, pendingCount: pending,
      }
    }),
    joined: joinedRaw
      .filter((j) => j.club.founderId !== me.id) // öz kulubum ayrıca göstərilir
      .map((j) => ({
        id: j.id, clubId: j.club.id, title: j.club.title, topic: j.club.topic, genre: j.club.genre,
        date: j.club.date, time: j.club.time, founder: j.club.founder.name,
        status: j.club.status === 'approved' ? j.status : j.club.status, // kulub onaysızdırsa onun statusu
        clubStatus: j.club.status,
      })),
  })
}

export const dynamic = 'force-dynamic'
