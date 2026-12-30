// GET /api/psy/stats — psixoloqun ÖZ statistikası və gəliri.
//   • Seans sayları statuslara görə (qısa istatistik)
//   • Gəlir: gün/həftə/ay — YALNIZ "done" (tamamlanmış) seanslardan, profil qiyməti ilə.
//     "done" seansın öz price sahəsi (bron anındaki qiymət) istifadə olunur.
//   • Müştərilər: ümumi / yeni (son 30 gündə ilk seansı olan) / əski
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requirePsychologist } from '@/lib/auth'

function dayKey(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

const MON_SHORT = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'İyn', 'İyl', 'Avq', 'Sen', 'Okt', 'Noy', 'Dek']

/** Son 6 ayın aylıq gəliri — Gəlir bölməsindəki bar sxem üçün */
function incomeHistory(
  doneSessions: { price: number; doneAt: Date | null; createdAt: Date }[],
  now: Date,
): { key: string; label: string; total: number }[] {
  return Array.from({ length: 6 }, (_, k) => {
    const back = 5 - k
    const start = new Date(now.getFullYear(), now.getMonth() - back, 1)
    const end = new Date(now.getFullYear(), now.getMonth() - back + 1, 1)
    const total = doneSessions
      .filter((s) => {
        const dt = s.doneAt ?? s.createdAt
        return dt >= start && dt < end
      })
      .reduce((a, s) => a + s.price, 0)
    return {
      key: `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}`,
      label: MON_SHORT[start.getMonth()],
      total,
    }
  })
}

export async function GET(req: NextRequest) {
  const me = await requirePsychologist(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız psixoloqlar üçündür' }, { status: 403 })

  const sessions = await db.session.findMany({ where: { psychologistId: me.id } })
  const today = dayKey()
  const now = new Date()

  const byStatus = {
    pending: sessions.filter((s) => s.status === 'pending').length,
    accepted: sessions.filter((s) => s.status === 'accepted').length,
    cancelled: sessions.filter((s) => s.status === 'cancelled').length,
    done: sessions.filter((s) => s.status === 'done').length,
  }
  const total = sessions.length

  // Gəlir — yalnız TAMAMLANMIŞ (done) seanslardan
  const doneSessions = sessions.filter((s) => s.status === 'done')
  const sumDone = (arr: { price: number }[]) => arr.reduce((a, s) => a + s.price, 0)

  // Gün: BU GÜN təqvim günü bitmiş (00:00-dan etibarən); Həftə: son 7 gün; Ay: son 30 gün
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const weekAgo = new Date(now.getTime() - 7 * 86400000)
  const monthAgo = new Date(now.getTime() - 30 * 86400000)
  const income = {
    day: sumDone(doneSessions.filter((s) => (s.doneAt ?? s.createdAt) >= todayStart)),
    week: sumDone(doneSessions.filter((s) => (s.doneAt ?? s.createdAt) >= weekAgo)),
    month: sumDone(doneSessions.filter((s) => (s.doneAt ?? s.createdAt) >= monthAgo)),
    total: sumDone(doneSessions),
    history: incomeHistory(doneSessions, now),
  }

  // Müştərilər: yeni = son 30 gündə ilk dəfə gələn; əski = əvvəldən olan
  const clientIds = Array.from(new Set(sessions.map((s) => s.clientId)))
  const newClients: string[] = []
  const oldClients: string[] = []
  for (const cid of clientIds) {
    const mine = sessions.filter((s) => s.clientId === cid)
    const first = mine.reduce((oldest, s) => (s.createdAt < oldest.createdAt ? s : oldest), mine[0])
    if (first.createdAt >= monthAgo) newClients.push(cid)
    else oldClients.push(cid)
  }

  const clients = await db.user.findMany({
    where: { id: { in: clientIds } },
    select: { id: true, name: true, email: true, phone: true },
  })
  const sessionsCountByClient: Record<string, number> = {}
  for (const s of sessions) sessionsCountByClient[s.clientId] = (sessionsCountByClient[s.clientId] ?? 0) + 1

  return NextResponse.json({
    me,
    status: byStatus,
    total,
    income,
    clients: {
      total: clientIds.length,
      newCount: newClients.length,
      oldCount: oldClients.length,
      rows: clients.map((c) => ({
        ...c,
        sessions: sessionsCountByClient[c.id] ?? 0,
        isNew: newClients.includes(c.id),
      })),
    },
  })
}

export const dynamic = 'force-dynamic'
