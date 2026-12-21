// POST /api/auth/login — kabinet girişi.
// Gövdə: { email, password }. Uğurlu cavabda token qaytarır (sonrakı
// sorğularda Authorization: Bearer <token> başlığı ilə göndərilir).
import { NextRequest, NextResponse } from 'next/server'
import { createHash, randomBytes } from 'node:crypto'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const email = String(body?.email ?? '').trim().toLowerCase()
    const password = String(body?.password ?? '')
    if (!email || !password) {
      return NextResponse.json({ error: 'E-poçt və parol tələb olunur' }, { status: 400 })
    }
    const sp = await db.specialist.findUnique({ where: { email } })
    const hash = (s: string) => createHash('sha256').update(s).digest('hex')
    if (!sp || sp.password !== hash(password)) {
      return NextResponse.json({ error: 'E-poçt və ya parol yanlışdır' }, { status: 401 })
    }
    const token = randomBytes(24).toString('hex')
    const expiresAt = new Date(Date.now() + 30 * 24 * 3600 * 1000)
    await db.token.create({ data: { specialistId: sp.id, token, expiresAt } })
    return NextResponse.json({
      token,
      me: { id: sp.id, name: sp.name, role: sp.role, title: sp.title, photo: sp.photo, email: sp.email, price: sp.price, isAdmin: sp.isAdmin, meetLink: sp.meetLink },
    })
  } catch (e) {
    console.error('login xətası:', e)
    return NextResponse.json({ error: 'Server xətası' }, { status: 500 })
  }
}
