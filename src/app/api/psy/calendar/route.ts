// /api/psy/calendar — psixoloqun təqvimi (ÖZ təqvimi; hər gün/saat "boş" və ya "dolu").
//   GET ?from=&to= — öz slotları (yalnız psixoloq).
//   POST  — slot əlavə et / varsa tərsinə çevir: { date, time, busy } (toggle)
//   DELETE ?id= — slotu sil
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requirePsychologist } from '@/lib/auth'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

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
  const busy = Boolean(body?.busy)
  const note = body?.note ? String(body.note).slice(0, 200) : null
  if (!DATE_RE.test(date) || !TIME_RE.test(time)) {
    return NextResponse.json({ error: 'Tarix (YYYY-MM-DD) və saat (HH:MM) tələb olunur' }, { status: 400 })
  }

  // Varolan slotu toggle et: busy → free, free → busy
  const existing = await db.calendarSlot.findUnique({ where: { userId_date_time: { userId: me.id, date, time } } })
  if (existing) {
    const updated = await db.calendarSlot.update({
      where: { id: existing.id },
      data: { busy: busy !== existing.busy ? existing.busy : busy, note },
    })
    // Sadələşdirilmiş toggle: həmişə göndərilən busy tətbiq olunmur — əvəzinə
    // "eyni dəyər gəlirsə slot silinir, fərqli gəlirsə dəyişir"
    if (existing.busy === busy) {
      await db.calendarSlot.delete({ where: { id: existing.id } })
      return NextResponse.json({ removed: true })
    }
    return NextResponse.json({ slot: updated })
  }

  const slot = await db.calendarSlot.create({ data: { userId: me.id, date, time, busy, note } })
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
