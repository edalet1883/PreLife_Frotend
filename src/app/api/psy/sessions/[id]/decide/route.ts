// PATCH /api/psy/sessions/[id]/decide — psixoloq seans haqqında qərar verir.
//   Gövdə: { decision: "accept" | "cancel" | "done", reason? }
//   • accept — pending → accepted. Eyni saata başqa seans qəbul OLUNMAZ (409).
//   • cancel — pending|accepted → cancelled. Müştəriyə bildiriş gedir.
//     (onay pəncərəsi klient tərəfindədir; serverdə reason qeyd olunur)
//   • done   — accepted → done. Gəlirə düşür.
// Yalnız ÖZ seansına təsir edə bilər (where psychologistId = me).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requirePsychologist } from '@/lib/auth'

const FLOW: Record<string, { from: string[]; to: string }> = {
  accept: { from: ['pending'], to: 'accepted' },
  cancel: { from: ['pending', 'accepted'], to: 'cancelled' },
  done: { from: ['accepted'], to: 'done' },
}

async function notify(userId: string, title: string, body: string, sessionId: string) {
  try {
    await db.notification.create({ data: { userId, title, body, sessionId } })
  } catch (e) {
    console.error('bildiriş yazıla bilmədi:', e)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const me = await requirePsychologist(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız psixoloqlar üçündür' }, { status: 403 })

  const { id } = await params
  const body = await req.json().catch(() => null)
  const decision = String(body?.decision ?? '')
  const reason = body?.reason ? String(body.reason).slice(0, 300) : null

  const rule = FLOW[decision]
  if (!rule) return NextResponse.json({ error: 'Bilinməyən əməliyyat' }, { status: 400 })

  const s = await db.session.findUnique({ where: { id } })
  if (!s || s.psychologistId !== me.id) {
    return NextResponse.json({ error: 'Seans tapılmadı' }, { status: 404 })
  }
  if (!rule.from.includes(s.status)) {
    return NextResponse.json({ error: `Bu seansın statusu "${s.status}" — bu əməliyyat mümkün deyil` }, { status: 409 })
  }

  // QƏBUL: eyni gün eyni saatda (±düru) başqa PENDING/ACCEPTED seans olmasın
  if (decision === 'accept') {
    const same = await db.session.findMany({
      where: { psychologistId: me.id, date: s.date, status: { in: ['pending', 'accepted'] }, id: { not: s.id } },
    })
    if (same.some((x) => x.time === s.time)) {
      return NextResponse.json({ error: 'Bu saatda artıq qəbul edilmiş seans var — əvvəlkini ləğv edin və ya yeni vaxt təklif edin' }, { status: 409 })
    }
  }

  const updated = await db.session.update({
    where: { id },
    data: {
      status: rule.to,
      decidedAt: decision === 'accept' ? new Date() : s.decidedAt,
      doneAt: decision === 'done' ? new Date() : s.doneAt,
      cancelReason: decision === 'cancel' ? reason : s.cancelReason,
      cancelledBy: decision === 'cancel' ? 'psychologist' : s.cancelledBy,
    },
  })

  // Müştəriyə bildiriş
  if (decision === 'accept') {
    await notify(s.clientId, 'Seans təsdiqləndi ✓', `Psixoloq ${me.name} ${s.date} ${s.time} görüşünü qəbul etdi.`, s.id)
  } else if (decision === 'cancel') {
    await notify(s.clientId, 'Seans ləğv edildi', `Psixoloq ${me.name} ${s.date} ${s.time} görüşünü ləğv etdi.${reason ? ` Səbəb: ${reason}` : ''}`, s.id)
  }

  return NextResponse.json({ session: updated })
}

export const dynamic = 'force-dynamic'
