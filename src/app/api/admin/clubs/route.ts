// /api/admin/clubs — KULUB ONAYLARI (bölmə 7): baş admin VƏ YA yarım admin.
//   GET   — bütün kulublar (statuslarına görə; yarım admin BURADA və kitabxanada
//           gördüyü üçün bu marşrut ona da açıqdır — "yarım admin yalnız bu bölümü
//           ve kulüp onaylarını görür").
//   PATCH { id, status } — onay / rədd. Onaydan sonra təsisçiyə panel açılır.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'
import { CLUB_APPROVER_ROLES } from '@/lib/roles'

export async function GET(req: NextRequest) {
  const me = await requireRole(req, ...CLUB_APPROVER_ROLES)
  if (!me) return NextResponse.json({ error: 'Kulub onayları baş admin və yarım admin üçündür' }, { status: 403 })

  const clubs = await db.readingClub.findMany({
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    include: {
      founder: { select: { id: true, name: true, email: true } },
      requests: { select: { userId: true, status: true } },
    },
  })

  return NextResponse.json({
    clubs: clubs.map((c) => {
      const approved = c.requests.filter((r) => r.status === 'approved').length
      const pending = c.requests.filter((r) => r.status === 'pending').length
      return {
        id: c.id, title: c.title, topic: c.topic, genre: c.genre, recommendedFor: c.recommendedFor,
        bookTitle: c.bookTitle, date: c.date, time: c.time, isOnline: c.isOnline,
        onlineLink: c.onlineLink, placeText: c.placeText, quota: c.quota, genderPolicy: c.genderPolicy,
        status: c.status, rejectReason: c.rejectReason, founder: c.founder,
        participants: approved, pendingCount: pending,
      }
    }),
  })
}

export async function PATCH(req: NextRequest) {
  const me = await requireRole(req, ...CLUB_APPROVER_ROLES)
  if (!me) return NextResponse.json({ error: 'Kulub onayları baş admin və yarım admin üçündür' }, { status: 403 })

  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '')
  const status = String(body?.status ?? '')
  if (!id || !['approved', 'rejected', 'pending'].includes(status)) {
    return NextResponse.json({ error: 'id və status (approved/rejected) tələb olunur' }, { status: 400 })
  }
  const club = await db.readingClub.findUnique({ where: { id } })
  if (!club) return NextResponse.json({ error: 'Kulub tapılmadı' }, { status: 404 })

  await db.readingClub.update({
    where: { id },
    data: { status, rejectReason: status === 'rejected' ? String(body?.rejectReason ?? '').slice(0, 300) : '' },
  })

  await db.notification.create({
    data: {
      userId: club.founderId,
      title: status === 'approved' ? 'Kulubunuz təsdiqləndi ✓' : status === 'rejected' ? 'Kulubunuz rədd edildi' : 'Kulub yenidən baxışdadır',
      body: status === 'approved'
        ? `"${club.title}" artıq "Oxu dairələri" bölməsində görünür — panelinizdən müraciətləri idarə edin.`
        : status === 'rejected'
          ? `"${club.title}" rədd edildi${body?.rejectReason ? `: ${String(body.rejectReason).slice(0, 200)}` : ''}.`
          : `"${club.title}" yenidən onay gözləyir.`,
    },
  }).catch(() => {})

  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
