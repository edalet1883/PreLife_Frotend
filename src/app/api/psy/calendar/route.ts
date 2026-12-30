// /api/psy/calendar — psixoloqun ÖZ təqvimi (ÖZ idarəetməsi).
//   GET ?from=&to= — öz slotları (yalnız psixoloq).
//   POST  — slotu AYDIN vəziyyətə sal: { date, time, state }
//           state: "free" (boş) | "busy" (dolu) | "rest" (istirahət) | "clear" (sil)
//           İstirahət = bron üçün qapalı, amma müştəriyə "dolu"dan fərqli göstərilir.
//           (Köhnə { busy } boolean göndərənlər üçün də işləyir.)
//   DELETE ?id= — slotu sil
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requirePsychologist } from '@/lib/auth'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
const REST_NOTE = 'istirahet'

// state → DB sahələri. rest = busy:true + note işarəsi
function fieldsOf(state: string, busyFromClient?: boolean): { busy: boolean; note: string | null } | null {
  if (state === 'free') return { busy: false, note: null }
  if (state === 'busy') return { busy: true, note: null }
  if (state === 'rest') return { busy: true, note: REST_NOTE }
  if (state === 'clear') return null
  // Köhnə müştərilər: { busy: true/false } göndərirdi — "clear" yoxdur
  if (typeof busyFromClient === 'boolean') return { busy: busyFromClient, note: null }
  return undefined as never
}

export async function GET(req: NextRequest) {
  const me = await requirePsychologist(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız psixoloqlar üçündür' }, { status: 403 })

  const from = req.nextUrl.searchParams.get('from') ?? ''
  const to = req.nextUrl.searchParams.get('to') ?? ''
  const where: Record<string, unknown> = { userId: me.id }
  if (DATE_RE.test(from) && DATE_RE.test(to)) where.date = { gte: from, lte: to }

  const slots = await db.calendarSlot.findMany({ where, orderBy: [{ date: 'asc' }, { time: 'asc' }] })
  return NextResponse.json({ slots })
}

export async function POST(req: NextRequest) {
  const me = await requirePsychologist(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız psixoloqlar üçündür' }, { status: 403 })

  const body = await req.json().catch(() => null)
  const date = String(body?.date ?? '')
  const time = String(body?.time ?? '')
  const state = String(body?.state ?? '')
  if (!DATE_RE.test(date) || !TIME_RE.test(time)) {
    return NextResponse.json({ error: 'Tarix (YYYY-MM-DD) və saat (HH:MM) tələb olunur' }, { status: 400 })
  }

  const fields = fieldsOf(state, Boolean(body?.busy))
  const unique = { userId_date_time: { userId: me.id, date, time } }
  const existing = await db.calendarSlot.findUnique({ where: unique })

  // clear — slotu tamamilə sil
  if (fields === null) {
    if (existing) await db.calendarSlot.delete({ where: { id: existing.id } })
    return NextResponse.json({ cleared: true })
  }

  if (existing) {
    const slot = await db.calendarSlot.update({ where: { id: existing.id }, data: fields })
    return NextResponse.json({ slot })
  }

  const slot = await db.calendarSlot.create({ data: { userId: me.id, date, time, ...fields } })
  return NextResponse.json({ slot }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const me = await requirePsychologist(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız psixoloqlar üçündür' }, { status: 403 })
  const id = req.nextUrl.searchParams.get('id') ?? ''
  const slot = await db.calendarSlot.findUnique({ where: { id } })
  if (!slot || slot.userId !== me.id) {
    return NextResponse.json({ error: 'Slot tapılmadı' }, { status: 404 })
  }
  await db.calendarSlot.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
