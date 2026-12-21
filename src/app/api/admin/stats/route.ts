// GET /api/admin/stats — BAŞ ADMIN üçün: bütün mütəxəssislərin meet hesabları
// və seans statistikası. Yalnız isAdmin=true hesabı girə bilər.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authSpecialist } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const me = await authSpecialist(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  if (!me.isAdmin) {
    return NextResponse.json({ error: 'Bu bölmə yalnız baş admin üçündür' }, { status: 403 })
  }

  const specialists = await db.specialist.findMany({
    where: { isAdmin: false },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      title: true,
      photo: true,
      price: true,
      meetLink: true,
      sessions: {
        select: { status: true, price: true, date: true, createdAt: true },
      },
    },
    orderBy: [{ role: 'asc' }, { name: 'asc' }],
  })

  const rows = specialists.map((sp) => {
    const s = sp.sessions
    return {
      id: sp.id,
      name: sp.name,
      email: sp.email,
      role: sp.role,
      title: sp.title,
      photo: sp.photo,
      price: sp.price,
      meetLink: sp.meetLink,
      stats: {
        total: s.length,
        pending: s.filter((x) => x.status === 'pending').length,
        accepted: s.filter((x) => x.status === 'accepted').length,
        rejected: s.filter((x) => x.status === 'rejected').length,
        cancelled: s.filter((x) => x.status === 'cancelled').length,
        done: s.filter((x) => x.status === 'done').length,
        earnings: s.filter((x) => x.status === 'accepted' || x.status === 'done').reduce((a, x) => a + x.price, 0),
      },
    }
  })

  const totals = rows.reduce(
    (a, r) => ({
      specialists: rows.length,
      sessions: a.sessions + r.stats.total,
      pending: a.pending + r.stats.pending,
      accepted: a.accepted + r.stats.accepted,
      done: a.done + r.stats.done,
      earnings: a.earnings + r.stats.earnings,
    }),
    { specialists: 0, sessions: 0, pending: 0, accepted: 0, done: 0, earnings: 0 }
  )

  return NextResponse.json({ me, rows, totals })
}

export const dynamic = 'force-dynamic'
