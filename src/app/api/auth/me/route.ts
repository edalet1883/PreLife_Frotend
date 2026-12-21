// GET /api/auth/me — token-dən hazırkı mütəxəssisi qaytarır.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authSpecialist } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const auth = await authSpecialist(req)
  if (!auth) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  return NextResponse.json({ me: auth })
}

// POST /api/auth/logout — token-i ləğv edir.
export async function POST(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim()
  if (token) await db.token.deleteMany({ where: { token } })
  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
