// GET /api/diet/surveys — dietoloqun ÖZ danışanlarının anketləri (GİZLİLİK).
//   Yalnız bu dietoloqla (statusu ləğv edilməmiş) diet görüşü OLAN danışanların
//   anketləri qaytarılır. Admin və başqa dietoloqlar GÖRƏ BİLMƏZ.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireDietitian } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const me = await requireDietitian(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız dietoloqlar üçündür' }, { status: 403 })

  // Öz danışanlarım: bu dietoloqla diet görüşü olan istifadəçilər
  const mySessions = await db.session.findMany({
    where: { psychologistId: me.id, kind: 'diet', status: { not: 'cancelled' } },
    select: { clientId: true, status: true },
  })
  const clientIds = Array.from(new Set(mySessions.map((s) => s.clientId)))
  if (clientIds.length === 0) return NextResponse.json({ surveys: [], missing: [] })

  const surveys = await db.dietSurvey.findMany({
    where: { clientId: { in: clientIds } },
    include: { client: { select: { id: true, name: true } } },
    orderBy: { updatedAt: 'desc' },
  })

  // Anketi hələ YOXDUR — dietoloqun xatırlatması üçün (adları ilə)
  const noSurveyIds = clientIds.filter((cid) => !surveys.some((sv) => sv.clientId === cid))
  const noSurveyUsers = noSurveyIds.length
    ? await db.user.findMany({ where: { id: { in: noSurveyIds } }, select: { id: true, name: true } })
    : []

  return NextResponse.json({
    surveys: surveys.map((sv) => ({
      id: sv.id,
      client: sv.client,
      heightCm: sv.heightCm,
      weightKg: sv.weightKg,
      age: sv.age,
      goal: sv.goal,
      allergies: sv.allergies,
      diseases: sv.diseases,
      updatedAt: sv.updatedAt,
    })),
    // Hansı danışanların anketi HƏLƏ YOXDUR — dietoloqun xatırlatması üçün
    missing: noSurveyUsers.map((u) => ({ id: u.id, name: u.name })),
  })
}

export const dynamic = 'force-dynamic'
