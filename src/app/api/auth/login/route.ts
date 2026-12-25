// POST /api/auth/login — parol ilə giriş (mərhələ 1).
// Parol düzgündəsə e-poçtla OTP kodu göndərilir → /api/auth/verify (mərhələ 2).
// Gövdə: { email, password }
import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'node:crypto'
import { db } from '@/lib/db'
import { sendOtpEmail } from '@/lib/mailer'

const hash = (s: string) => createHash('sha256').update(s).digest('hex')

// Sadə sürət limiti: eyni e-poçta 60 saniyədə 1 kod
const lastSent = new Map<string, number>()

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const email = String(body?.email ?? '').trim().toLowerCase()
    const password = String(body?.password ?? '')
    if (!email || !password) {
      return NextResponse.json({ error: 'E-poçt və parol tələb olunur' }, { status: 400 })
    }

    const user = await db.user.findUnique({ where: { email } })
    if (!user || user.passwordHash !== hash(password)) {
      return NextResponse.json({ error: 'E-poçt və ya parol yanlışdır' }, { status: 401 })
    }

    // 60 saniyəlik limit
    const prev = lastSent.get(email) ?? 0
    if (Date.now() - prev < 60_000) {
      return NextResponse.json({ error: 'Kod az əvvəl göndərilib — 1 dəqiqə sonra yenidən cəhd edin' }, { status: 429 })
    }

    const code = String(Math.floor(100000 + Math.random() * 900000))
    await db.otpCode.create({
      data: { userId: user.id, code, purpose: 'login', expiresAt: new Date(Date.now() + 10 * 60 * 1000) },
    })
    lastSent.set(email, Date.now())
    const mail = await sendOtpEmail(email, code)

    return NextResponse.json({ ok: true, email, devCode: mail.devCode })
  } catch (e) {
    console.error('login xətası:', e)
    return NextResponse.json({ error: 'Server xətası' }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'
