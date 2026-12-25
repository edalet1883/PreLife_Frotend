// GET /api/my/meal-plan — danışanın ÖZ yemək planları (gün və öyün bazında).
//   Yalnız giriş etmiş istifadəçinin öz planları — GİZLİLİK serverdə təmin olunur.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })

  const from = req.nextUrl.searchParams.get('from') ?? ''
  const to = req.nextUrl.searchParams.get('to') ?? ''
  const where: Record<string, unknown> = { clientId: me.id }
  if (/^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
    where.date = { gte: from, lte: to }
  }

  const plans = await db.dietMealPlan.findMany({
    where,
    orderBy: [{ date: 'asc' }, { updatedAt: 'asc' }],
    include: { dietitian: { select: { id: true, name: true } } },
  })

  return NextResponse.json({
    plans: plans.map((p) => ({
      id: p.id,
      date: p.date,
      dietitianId: p.dietitian.id,
      dietitianName: p.dietitian.name,
      meals: JSON.parse(p.meals || '[]') as { meal: string; text: string; kcal?: number }[],
      note: p.note,
      updatedAt: p.updatedAt,
    })),
  })
}

export const dynamic = 'force-dynamic'
