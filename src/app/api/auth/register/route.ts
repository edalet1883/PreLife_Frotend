// POST /api/auth/register — adi qeydiyyat (hər kəs "user" rolunda başlayır).
// Gövdə: { name, email, password, phone? }
// Parol düzgündəsə e-poçtla OTP kodu göndərilir → /api/auth/verify
import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'node:crypto'
import { db } from '@/lib/db'
import { sendOtpEmail } from '@/lib/mailer'

export const hash = (s: string) => createHash('sha256').update(s).digest('hex')

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const name = String(body?.name ?? '').trim()
    const email = String(body?.email ?? '').trim().toLowerCase()
    const password = String(body?.password ?? '')
    const phone = body?.phone ? String(body.phone).slice(0, 30) : null

    if (!name || name.length < 2) {
      return NextResponse.json({ error: 'Adınızı yazın' }, { status: 400 })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Düzgün e-poçt yazın' }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Parol ən azı 6 simvol olmalıdır' }, { status: 400 })
    }

    const existing = await db.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'Bu e-poçt artıq qeydiyyatlıdır — giriş edin' }, { status: 409 })
    }

    const user = await db.user.create({
      data: { name, email, phone, passwordHash: hash(password), role: 'user' },
    })

    // OTP kodu göndər
    const code = String(Math.floor(100000 + Math.random() * 900000))
    await db.otpCode.create({
      data: { userId: user.id, code, purpose: 'login', expiresAt: new Date(Date.now() + 10 * 60 * 1000) },
    })
    const mail = await sendOtpEmail(email, code)

    return NextResponse.json(
      { ok: true, email, devCode: mail.devCode },
      { status: 201 }
    )
  } catch (e) {
    console.error('register xətası:', e)
    return NextResponse.json({ error: 'Server xətası' }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'
