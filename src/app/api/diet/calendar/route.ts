// /api/diet/calendar — dietoloqun təqvimi (psixoloq təqvimi ilə eyni model/calendarSlot).
//   GET ?from=&to= — öz slotları; POST — slot aç/doldur/toggle; DELETE ?id= — sil.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireDietitian } from '@/lib/auth'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export async function GET(req: NextRequest) {
  const me = await requireDietitian(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız dietoloqlar üçündür' }, { status: 403 })

  const from = req.nextUrl.searchParams.get('from') ?? ''
  const to = req.nextUrl.searchParams.get('to') ?? ''
  const where: Record<string, unknown> = { userId: me.id }
  if (DATE_RE.test(from) && DATE_RE.test(to)) where.date = { gte: from, lte: to }

  const slots = await db.calendarSlot.findMany({ where, orderBy: [{ date: 'asc' }, { time: 'asc' }] })
  return NextResponse.json({ slots })
}

export async function POST(req: NextRequest) {
  const me = await requireDietitian(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız dietoloqlar üçündür' }, { status: 403 })

  const body = await req.json().catch(() => null)
  const date = String(body?.date ?? '')
  const time = String(body?.time ?? '')
  const busy = Boolean(body?.busy)
  const note = body?.note ? String(body.note).slice(0, 200) : null
  if (!DATE_RE.test(date) || !TIME_RE.test(time)) {
    return NextResponse.json({ error: 'Tarix (YYYY-MM-DD) və saat (HH:MM) tələb olunur' }, { status: 400 })
  }

  const existing = await db.calendarSlot.findUnique({ where: { userId_date_time: { userId: me.id, date, time } } })
  if (existing) {
    if (existing.busy === busy) {
      // Eyni dəyər gəlirsə slot silinir
      await db.calendarSlot.delete({ where: { id: existing.id } })
      return NextResponse.json({ removed: true })
    }
    const updated = await db.calendarSlot.update({ where: { id: existing.id }, data: { busy, note } })
    return NextResponse.json({ slot: updated })
  }

  const slot = await db.calendarSlot.create({ data: { userId: me.id, date, time, busy, note } })
  return NextResponse.json({ slot }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const me = await requireDietitian(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız dietoloqlar üçündür' }, { status: 403 })
  const id = req.nextUrl.searchParams.get('id') ?? ''
  const slot = await db.calendarSlot.findUnique({ where: { id } })
  if (!slot || slot.userId !== me.id) {
    return NextResponse.json({ error: 'Slot tapılmadı' }, { status: 404 })
  }
  await db.calendarSlot.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
