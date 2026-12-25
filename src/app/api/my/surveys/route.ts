// /api/my/surveys — danışanın ÖZ anketi (boy, kilo, yaş, hedef, alerji, xəstəliklər).
//   GET   — yalnız öz anketi (yoxdursa null).
//   PATCH — öz anketini yaradır/yeniləyir. Validasiya: boy 120–230 sm,
//          kilo 30–300 kq, yaş 10–100, hədəf — bilinən seçimlərdən.
//   GİZLİLİK: anketi yalnız danışanın özü və ÖZ dietoloqu görür (admin GÖRMƏZ).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authUser } from '@/lib/auth'
import { SURVEY_GOALS } from '@/lib/diet'

const VALID_GOALS = SURVEY_GOALS.map((g) => g.key as string)

export async function GET(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })

  const survey = await db.dietSurvey.findUnique({
    where: { clientId: me.id },
    select: { heightCm: true, weightKg: true, age: true, goal: true, allergies: true, diseases: true, updatedAt: true },
  })
  return NextResponse.json({ survey: survey ?? null })
}

export async function PATCH(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })

  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Məlumat göndərilmədi' }, { status: 400 })

  const heightCm = Math.round(Number(body?.heightCm))
  const weightKg = Number(body?.weightKg)
  const age = Math.round(Number(body?.age))
  const goal = String(body?.goal ?? '')
  const allergies = String(body?.allergies ?? '').slice(0, 500)
  const diseases = String(body?.diseases ?? '').slice(0, 500)

  if (!(heightCm >= 120 && heightCm <= 230)) {
    return NextResponse.json({ error: 'Boy 120–230 sm aralığında olmalıdır' }, { status: 400 })
  }
  if (!(weightKg >= 30 && weightKg <= 300)) {
    return NextResponse.json({ error: 'Kilo 30–300 kq aralığında olmalıdır' }, { status: 400 })
  }
  if (!(age >= 10 && age <= 100)) {
    return NextResponse.json({ error: 'Yaş 10–100 aralığında olmalıdır' }, { status: 400 })
  }
  if (!VALID_GOALS.includes(goal)) {
    return NextResponse.json({ error: 'Hədəf seçilməlidir' }, { status: 400 })
  }

  const survey = await db.dietSurvey.upsert({
    where: { clientId: me.id },
    create: { clientId: me.id, heightCm, weightKg, age, goal, allergies, diseases },
    update: { heightCm, weightKg, age, goal, allergies, diseases },
    select: { heightCm: true, weightKg: true, age: true, goal: true, allergies: true, diseases: true, updatedAt: true },
  })

  return NextResponse.json({ survey })
}

export const dynamic = 'force-dynamic'
