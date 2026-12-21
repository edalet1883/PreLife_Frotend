// GET  /api/sessions — mütəxəssis üçün: YALNIZ öz seansları (girişsiz: 401).
// POST /api/sessions — müştəri üçün: yeni bron (status: pending).
//    Gövdə: { specialistId, clientName, clientEmail, clientPhone?, date, time, topic, note? }
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authSpecialist } from '@/lib/auth'
import { logAction } from '@/lib/log'

const SESSION_MIN = 50 // seans müddəti (dəq) — toqquşma yoxlaması üçün

function overlaps(a: string, b: string) {
  const [ah, am] = a.split(':').map(Number)
  const [bh, bm] = b.split(':').map(Number)
  return Math.abs(ah * 60 + am - (bh * 60 + bm)) < SESSION_MIN
}

export async function GET(req: NextRequest) {
  const me = await authSpecialist(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const sessions = await db.session.findMany({
    where: { specialistId: me.id },
    orderBy: [{ date: 'desc' }, { time: 'desc' }],
  })
  return NextResponse.json({ me, sessions })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const specialistId = String(body?.specialistId ?? '')
    const date = String(body?.date ?? '')
    const time = String(body?.time ?? '')
    const topic = String(body?.topic ?? '')
    const clientName = String(body?.clientName ?? 'Demo müştəri')
    const clientEmail = String(body?.clientEmail ?? 'demo@prelife.az')
    const clientPhone = body?.clientPhone ? String(body.clientPhone) : null
    const note = body?.note ? String(body.note).slice(0, 500) : null

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time) || !topic) {
      return NextResponse.json({ error: 'Tarix, saat və mövzu tələb olunur' }, { status: 400 })
    }
    const sp = await db.specialist.findUnique({ where: { id: specialistId } })
    if (!sp) return NextResponse.json({ error: 'Mütəxəssis tapılmadı' }, { status: 404 })

    // Toqquşma: eyni gündə qəbul olunmuş və ya gözləmədə olan seans ±50 dəq
    const sameDay = await db.session.findMany({
      where: { specialistId, date, status: { in: ['pending', 'accepted'] } },
    })
    if (sameDay.some((s) => overlaps(s.time, time))) {
      return NextResponse.json({ error: 'Bu vaxtda artıq seans var — başqa saat seç' }, { status: 409 })
    }
    // Manual blok olunmuş vaxtlar
    const blocked = await db.blockedSlot.findMany({ where: { specialistId, date } })
    if (blocked.some((b) => overlaps(b.time, time))) {
      return NextResponse.json({ error: 'Bu vaxt mütəxəssis üçün doludur' }, { status: 409 })
    }

    const session = await db.session.create({
      data: {
        specialistId,
        clientName,
        clientEmail,
        clientPhone,
        date,
        time,
        topic,
        note,
        price: sp.price,
        status: 'pending',
      },
    })
    await logAction(sp.id, session.id, 'session_new', `Yeni bron istəyi: ${clientName} — ${date} ${time} (${topic})`)
    return NextResponse.json({ session }, { status: 201 })
  } catch (e) {
    console.error('bron xətası:', e)
    return NextResponse.json({ error: 'Server xətası' }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'
