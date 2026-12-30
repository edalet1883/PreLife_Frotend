// GET /api/dietitians/[id]/slots?date=YYYY-MM-DD — dietoloqun həmin günlük saatları.
//   Təqvim slotları + aktiv görüşlər birləşir → hər saat "free" | "busy".
//   Yalnız verified + aktiv rollu dietoloqun saatları görünür.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const date = req.nextUrl.searchParams.get('date') ?? ''
  if (!DATE_RE.test(date)) {
    return NextResponse.json({ error: 'Tarix (YYYY-MM-DD) tələb olunur' }, { status: 400 })
  }

  const profile = await db.dietProfile.findUnique({
    where: { id },
    select: { verified: true, userId: true, user: { select: { role: true } } },
  })
  if (!profile || !profile.verified || profile.user.role !== 'dietoloq') {
    return NextResponse.json({ error: 'Dietoloq tapılmadı' }, { status: 404 })
  }

  const slots = await db.calendarSlot.findMany({ where: { userId: profile.userId, date }, select: { time: true, busy: true } })
  const sessions = await db.session.findMany({
    where: { psychologistId: profile.userId, date, status: { in: ['pending', 'accepted'] } },
    select: { time: true },
  })

  const busySet = new Set<string>([
    ...slots.filter((s) => s.busy).map((s) => s.time),
    ...sessions.map((s) => s.time),
  ])
  const freeSet = new Set<string>(slots.filter((s) => !s.busy).map((s) => s.time))

  // İş günü sırası: 00:00–05:59 "gecə" saatları 23:00-dən SONRA göstərilir —
  // dietoloq gecə yarısı qəbul saatları (00:00, 01:00, 02:00...) aça bilər və
  // bunlar həmin günün axşamının davamı kimi sonda çıxır.
  const wd = (t: string) => {
    const h = Number(t.slice(0, 2))
    const m = Number(t.slice(3, 5))
    return (h < 6 ? h + 24 : h) * 60 + m
  }
  const times = Array.from(new Set([...freeSet, ...busySet])).sort((a, b) => wd(a) - wd(b))
  const rows = times.map((t) => ({ time: t, free: freeSet.has(t) && !busySet.has(t) }))

  return NextResponse.json({ date, slots: rows, hasFree: freeSet.size > 0 })
}

export const dynamic = 'force-dynamic'
