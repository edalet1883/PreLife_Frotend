// GET /api/sessions/stats — mütəxəssis kabinetinin statistikası.
// Gün/həftə/ay/il üzrə: qəbul, rədd, ləğv, bitmiş sayı; bu günün dolu saatları;
// gələcək seans sayı; cəmi qazanc (qəbul + bitmiş).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authSpecialist } from '@/lib/auth'

function dayKey(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export async function GET(req: NextRequest) {
  const me = await authSpecialist(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })

  const sessions = await db.session.findMany({ where: { specialistId: me.id } })
  const today = dayKey()
  const now = new Date()
  const weekAgo = new Date(now.getTime() - 7 * 86400000)
  const monthAgo = new Date(now.getTime() - 30 * 86400000)
  const yearAgo = new Date(now.getTime() - 365 * 86400000)

  const byRange = (from: Date) => {
    const created = sessions.filter((s) => s.createdAt >= from)
    return {
      total: created.length,
      accepted: created.filter((s) => s.status === 'accepted').length,
      pending: created.filter((s) => s.status === 'pending').length,
      rejected: created.filter((s) => s.status === 'rejected').length,
      cancelled: created.filter((s) => s.status === 'cancelled').length,
      done: created.filter((s) => s.status === 'done').length,
    }
  }

  // Bu günün dolu saatları (pending + accepted + manual bloklar)
  const todaySessions = sessions.filter((s) => s.date === today && (s.status === 'pending' || s.status === 'accepted'))
  const blocked = await db.blockedSlot.findMany({ where: { specialistId: me.id, date: today } })
  const busyToday = [...todaySessions.map((s) => s.time), ...blocked.map((b) => b.time)].sort()

  const upcoming = sessions.filter((s) => s.status === 'accepted' && (s.date > today || (s.date === today && s.time >= new Date().toTimeString().slice(0, 5))))
  const earnings = sessions.filter((s) => s.status === 'accepted' || s.status === 'done').reduce((a, s) => a + s.price, 0)

  return NextResponse.json({
    today: { date: today, busy: busyToday, free: busyToday.length === 0, upcomingToday: todaySessions.filter((s) => s.status === 'accepted').length },
    ranges: {
      day: byRange(new Date(now.getTime() - 86400000)),
      week: byRange(weekAgo),
      month: byRange(monthAgo),
      year: byRange(yearAgo),
    },
    totals: {
      all: sessions.length,
      accepted: sessions.filter((s) => s.status === 'accepted').length,
      pending: sessions.filter((s) => s.status === 'pending').length,
      rejected: sessions.filter((s) => s.status === 'rejected').length,
      cancelled: sessions.filter((s) => s.status === 'cancelled').length,
      done: sessions.filter((s) => s.status === 'done').length,
      upcoming,
      earnings,
    },
  })
}

export const dynamic = 'force-dynamic'
