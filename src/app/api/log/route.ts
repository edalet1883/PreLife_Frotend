// GET /api/log — mütəxəssisin ÖZ dəyişiklik jurnalı (son 60 qeyd).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authSpecialist } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const me = await authSpecialist(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const logs = await db.sessionLog.findMany({
    where: { specialistId: me.id },
    orderBy: { createdAt: 'desc' },
    take: 60,
  })
  return NextResponse.json({ logs })
}

export const dynamic = 'force-dynamic'
