// GET  /api/busy?specialistId=..&date=.. — həmin gündəki dolu saatlar (bron + blok).
// POST /api/busy — mütəxəssis özü üçün dolu vaxt əlavə edir: { date, time, reason? }
// DELETE /api/busy?id=.. — manual bloku silir (yalnız öz bloku).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authSpecialist } from '@/lib/auth'
import { logAction } from '@/lib/log'

export async function GET(req: NextRequest) {
  const spId = req.nextUrl.searchParams.get('specialistId') ?? ''
  const date = req.nextUrl.searchParams.get('date') ?? ''
  if (!spId || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: 'specialistId və date tələb olunur' }, { status: 400 })
  }
  const sessions = await db.session.findMany({
    where: { specialistId: spId, date, status: { in: ['pending', 'accepted'] } },
    select: { time: true },
  })
  const blocked = await db.blockedSlot.findMany({ where: { specialistId: spId, date }, select: { time: true } })
  const busy = [...new Set([...sessions.map((s) => s.time), ...blocked.map((b) => b.time)])].sort()
  return NextResponse.json({ busy })
}

export async function POST(req: NextRequest) {
  const me = await authSpecialist(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const body = await req.json().catch(() => null)
  const date = String(body?.date ?? '')
  const time = String(body?.time ?? '')
  const reason = body?.reason ? String(body.reason).slice(0, 200) : null
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
    return NextResponse.json({ error: 'Tarix və saat tələb olunur' }, { status: 400 })
  }
  const slot = await db.blockedSlot.create({ data: { specialistId: me.id, date, time, reason } })
  await logAction(me.id, null, 'blocked_add', `Dolu vaxt əlavə edildi: ${date} ${time}${reason ? ` (${reason})` : ''}`)
  return NextResponse.json({ slot }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const me = await authSpecialist(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const id = req.nextUrl.searchParams.get('id') ?? ''
  const slot = await db.blockedSlot.findUnique({ where: { id } })
  if (!slot || slot.specialistId !== me.id) {
    return NextResponse.json({ error: 'Blok tapılmadı' }, { status: 404 })
  }
  await db.blockedSlot.delete({ where: { id } })
  await logAction(me.id, null, 'blocked_remove', `Dolu vaxt silindi: ${slot.date} ${slot.time}`)
  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
