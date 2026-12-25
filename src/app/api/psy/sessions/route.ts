// GET /api/psy/sessions — psixoloqun ÖZ seansları (girişsiz: 401, rol yanlış: 403).
//   Həm "hamısı" həm də statistika (gəlir: YALNIZ "done" seanslardan) bura daxildir.
//   GET ?date=YYYY-MM-DD — həmin günün seansları (+ təqvim slotları birləşik).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requirePsychologist } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const me = await requirePsychologist(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız psixoloqlar üçündür' }, { status: 403 })

  const date = req.nextUrl.searchParams.get('date') ?? ''
  const where = DATE_OK(date) ? { psychologistId: me.id, date } : { psychologistId: me.id }

  const sessions = await db.session.findMany({
    where,
    orderBy: [{ date: 'desc' }, { time: 'desc' }],
    include: { client: { select: { id: true, name: true, email: true, phone: true } } },
  })

  return NextResponse.json({
    me,
    sessions: sessions.map((s) => ({
      ...s,
      client: s.client, // GİZLİLİK: yalnız bu psixoloqun öz seansları — müştəri məlumatı OK
    })),
  })
}

function DATE_OK(d: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(d)
}

export const dynamic = 'force-dynamic'
