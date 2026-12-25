// POST /api/auth/resend — eyni e-poçta yeni OTP kodu göndərir.
// Gövdə: { email }  (parol tələb olunmur — login mərhələ 1 artıq keçilib)
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { sendOtpEmail } from '@/lib/mailer'

// Sadə sürət limiti (login route-u ilə eyni məntiq)
const lastSent = new Map<string, number>()

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const email = String(body?.email ?? '').trim().toLowerCase()
    if (!email) return NextResponse.json({ error: 'E-poçt tələb olunur' }, { status: 400 })

    const user = await db.user.findUnique({ where: { email } })
    if (!user) return NextResponse.json({ error: 'Hesab tapılmadı' }, { status: 404 })

    const prev = lastSent.get(email) ?? 0
    if (Date.now() - prev < 60_000) {
      return NextResponse.json({ error: 'Kod az əvvəl göndərilib — 1 dəqiqə sonra yenidən cəhd edin' }, { status: 429 })
    }

    // Köhnə istifadə olunmamış kodları ləğv et
    await db.otpCode.updateMany({ where: { userId: user.id, consumed: false }, data: { consumed: true } })

    const code = String(Math.floor(100000 + Math.random() * 900000))
    await db.otpCode.create({
      data: { userId: user.id, code, purpose: 'login', expiresAt: new Date(Date.now() + 10 * 60 * 1000) },
    })
    lastSent.set(email, Date.now())
    const mail = await sendOtpEmail(email, code)

    return NextResponse.json({ ok: true, devCode: mail.devCode })
  } catch (e) {
    console.error('resend xətası:', e)
    return NextResponse.json({ error: 'Server xətası' }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'
