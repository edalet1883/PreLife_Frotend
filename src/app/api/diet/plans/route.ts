// /api/diet/plans — dietoloqun GÜN və ÖYÜN bazında yemək planları.
//   GET    — öz yazdığı planlar (?clientId=&date= filtrləri; müştəri adları ilə).
//   POST   — danışana gün üçün plan YARADIR/YENİLƏYİR (upsert: client+gün tək).
//            Gövdə: { clientId, date, meals: [{ meal, text, kcal? }], note? }
//            Yalnız ÖZ danışanına (diet görüşü olan) plan yaza bilər.
//   DELETE ?id= — öz planını silir.
// GİZLİLİK: planı yalnız dietoloq özü və danışan görür (admin GÖRMƏZ).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireDietitian } from '@/lib/auth'
import { isMyDietClient } from '@/lib/diet-server'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export async function GET(req: NextRequest) {
  const me = await requireDietitian(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız dietoloqlar üçündür' }, { status: 403 })

  const clientId = req.nextUrl.searchParams.get('clientId') ?? ''
  const date = req.nextUrl.searchParams.get('date') ?? ''
  const where: Record<string, unknown> = { dietitianId: me.id }
  if (clientId) where.clientId = clientId
  if (DATE_RE.test(date)) where.date = date

  const plans = await db.dietMealPlan.findMany({
    where,
    orderBy: [{ date: 'desc' }, { updatedAt: 'desc' }],
    include: { client: { select: { id: true, name: true } } },
    take: 200,
  })

  return NextResponse.json({
    plans: plans.map((p) => ({
      id: p.id,
      clientId: p.clientId,
      clientName: p.client.name,
      date: p.date,
      meals: JSON.parse(p.meals || '[]') as { meal: string; text: string; kcal?: number }[],
      note: p.note,
      updatedAt: p.updatedAt,
    })),
  })
}

export async function POST(req: NextRequest) {
  const me = await requireDietitian(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız dietoloqlar üçündür' }, { status: 403 })

  const body = await req.json().catch(() => null)
  const clientId = String(body?.clientId ?? '')
  const date = String(body?.date ?? '')
  const note = body?.note ? String(body.note).slice(0, 500) : ''
  const mealsRaw = Array.isArray(body?.meals) ? body.meals : []

  if (!clientId || !DATE_RE.test(date)) {
    return NextResponse.json({ error: 'Danışan və tarix (YYYY-MM-DD) tələb olunur' }, { status: 400 })
  }

  // GİZLİLİK/QAYDA: planı yalnız ÖZ danışanına yazmaq olar
  const mine = await isMyDietClient(me.id, clientId)
  if (!mine) {
    return NextResponse.json({ error: 'Bu istifadəçi sizin danışanınız deyil — əvvəlcə görüş təyin edin' }, { status: 403 })
  }

  // Öyünləri təmizlə: boş olmayan öyünlər qalır
  const meals = mealsRaw
    .map((m: { meal?: unknown; text?: unknown; kcal?: unknown }) => ({
      meal: String(m?.meal ?? '').slice(0, 60),
      text: String(m?.text ?? '').slice(0, 300),
      kcal: Number(m?.kcal) > 0 ? Math.round(Number(m?.kcal)) : undefined,
    }))
    .filter((m: { meal: string; text: string }) => m.meal && m.text)
  if (meals.length === 0) {
    return NextResponse.json({ error: 'Ən azı bir öyün doldurulmalıdır' }, { status: 400 })
  }

  const plan = await db.dietMealPlan.upsert({
    where: { clientId_date: { clientId, date } },
    create: { dietitianId: me.id, clientId, date, meals: JSON.stringify(meals), note },
    update: { dietitianId: me.id, meals: JSON.stringify(meals), note },
  })

  // Danışana bildiriş
  await db.notification.create({
    data: {
      userId: clientId,
      title: 'Yemək planın hazırdı 🥗',
      body: `${me.name} sənin ${date} üçün gün planını hazırladı — "Dietoloqlar" bölməsində aç.`,
    },
  }).catch(() => {})

  return NextResponse.json({ plan: { ...plan, meals } }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const me = await requireDietitian(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız dietoloqlar üçündür' }, { status: 403 })
  const id = req.nextUrl.searchParams.get('id') ?? ''
  const plan = await db.dietMealPlan.findUnique({ where: { id } })
  if (!plan || plan.dietitianId !== me.id) {
    return NextResponse.json({ error: 'Plan tapılmadı' }, { status: 404 })
  }
  await db.dietMealPlan.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
