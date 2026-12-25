// GET  /api/auth/me — token-dən hazırkı istifadəçini qaytarır (+ profil xülasələri).
//        psy — psixoloq doğrulaması; diet — dietoloq doğrulaması (rola görə).
// POST /api/auth/me — çıxış: tokeni silir.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })

  let psy: { verified: boolean } | null = null
  if (me.role === 'psychologist') {
    const p = await db.psyProfile.findUnique({ where: { userId: me.id }, select: { verified: true } })
    psy = p ? { verified: p.verified } : { verified: false }
  }

  let diet: { verified: boolean } | null = null
  if (me.role === 'dietoloq') {
    const d = await db.dietProfile.findUnique({ where: { userId: me.id }, select: { verified: true } })
    diet = d ? { verified: d.verified } : { verified: false }
  }

  const unread = await db.notification.count({ where: { userId: me.id, read: false } })
  return NextResponse.json({ me, psy, diet, unread })
}

export async function POST(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim()
  if (token) await db.userToken.deleteMany({ where: { token } })
  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
