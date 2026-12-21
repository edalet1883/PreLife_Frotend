// PATCH /api/sessions/[id]/decide — mütəxəssis seans haqqında qərar verir.
//   Gövdə: { decision: "accept" | "reject" | "cancel" | "done", reason?: string }
// Yalnız ÖZ seansına təsir edə bilər; hər dəyişiklik jurnala yazılır.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authSpecialist } from '@/lib/auth'
import { logAction } from '@/lib/log'

const FLOW: Record<string, { from: string[]; to: string; label: string }> = {
  accept: { from: ['pending'], to: 'accepted', label: 'Qəbul edildi' },
  reject: { from: ['pending'], to: 'rejected', label: 'Rədd edildi' },
  cancel: { from: ['pending', 'accepted'], to: 'cancelled', label: 'Ləğv edildi' },
  done: { from: ['accepted'], to: 'done', label: 'Bitdi (keçib)' },
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const me = await authSpecialist(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const { id } = await params
  const body = await req.json().catch(() => null)
  const decision = String(body?.decision ?? '')
  const reason = body?.reason ? String(body.reason).slice(0, 300) : null

  const rule = FLOW[decision]
  if (!rule) return NextResponse.json({ error: 'Bilinməyən əməliyyat' }, { status: 400 })

  const s = await db.session.findUnique({ where: { id } })
  if (!s || s.specialistId !== me.id) {
    return NextResponse.json({ error: 'Seans tapılmadı' }, { status: 404 })
  }
  if (!rule.from.includes(s.status)) {
    return NextResponse.json({ error: `Bu seansın statusu "${s.status}" — bu əməliyyat mümkün deyil` }, { status: 409 })
  }

  const updated = await db.session.update({
    where: { id },
    data: {
      status: rule.to,
      decidedAt: rule.to === 'accepted' || rule.to === 'rejected' ? new Date() : s.decidedAt,
      doneAt: rule.to === 'done' ? new Date() : s.doneAt,
      cancelReason: rule.to === 'cancelled' || rule.to === 'rejected' ? (reason ?? null) : s.cancelReason,
    },
  })

  const client = updated.clientName
  await logAction(
    me.id,
    id,
    decision === 'accept' ? 'accepted' : decision === 'reject' ? 'rejected' : decision === 'cancel' ? 'cancelled' : 'done',
    `${rule.label}: ${client} — ${updated.date} ${updated.time}${reason ? ` (səbəb: ${reason})` : ''}`
  )
  return NextResponse.json({ session: updated })
}

export const dynamic = 'force-dynamic'
