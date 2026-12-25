// GET /api/diet/sessions — dietoloqun ÖZ görüşləri (yalnız kind="diet", rol dietoloq).
//   Girişsiz: 401, rol yanlış: 403. GİZLİLİK: yalnız öz görüşləri.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireDietitian } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const me = await requireDietitian(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız dietoloqlar üçündür' }, { status: 403 })

  const sessions = await db.session.findMany({
    where: { psychologistId: me.id, kind: 'diet' },
    orderBy: [{ date: 'desc' }, { time: 'desc' }],
    include: { client: { select: { id: true, name: true, email: true, phone: true } } },
  })

  return NextResponse.json({
    me,
    sessions: sessions.map((s) => ({ ...s, client: s.client })),
  })
}

export const dynamic = 'force-dynamic'
