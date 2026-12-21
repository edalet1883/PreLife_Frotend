// PATCH /api/meet — mütəxəssis ÖZ meet linkini yeniləyir.
// Gövdə: { meetLink: string }
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authSpecialist } from '@/lib/auth'
import { logAction } from '@/lib/log'

export async function PATCH(req: NextRequest) {
  const me = await authSpecialist(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const body = await req.json().catch(() => null)
  const meetLink = String(body?.meetLink ?? '').trim()
  if (!/^https?:\/\/.+/.test(meetLink)) {
    return NextResponse.json({ error: 'Düzgün link yazın (https:// ilə başlayır)' }, { status: 400 })
  }
  const updated = await db.specialist.update({
    where: { id: me.id },
    data: { meetLink },
    select: { id: true, name: true, meetLink: true },
  })
  await logAction(me.id, null, 'meet_update', `Meet hesabı yeniləndi: ${meetLink}`)
  return NextResponse.json({ specialist: updated })
}

export const dynamic = 'force-dynamic'
