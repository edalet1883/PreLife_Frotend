// POST /api/auth/verify — OTP kodunu yoxlayır (mərhələ 2) və token qaytarır.
// Gövdə: { email, code }
// 3 yanlış cəhddən sonra kod ləğv olunur → /api/auth/resend
import { NextRequest, NextResponse } from 'next/server'
import { randomBytes } from 'node:crypto'
import { db } from '@/lib/db'
import { toAuthUser } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const email = String(body?.email ?? '').trim().toLowerCase()
    const code = String(body?.code ?? '').trim()
    if (!email || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: '6 rəqəmli kodu yazın' }, { status: 400 })
    }

    const user = await db.user.findUnique({ where: { email } })
    if (!user) return NextResponse.json({ error: 'Hesab tapılmadı' }, { status: 404 })

    // Ən son göndərilmiş, hələ istifadə olunmamış kod
    const otp = await db.otpCode.findFirst({
      where: { userId: user.id, consumed: false, purpose: 'login' },
      orderBy: { createdAt: 'desc' },
    })
    if (!otp) {
      return NextResponse.json({ error: 'Kod tapılmadı — yenidən göndərin' }, { status: 400 })
    }
    if (otp.expiresAt < new Date()) {
      return NextResponse.json({ error: 'Kodun vaxtı bitib — yenidən göndərin' }, { status: 400 })
    }
    if (otp.tries >= 3) {
      await db.otpCode.update({ where: { id: otp.id }, data: { consumed: true } })
      return NextResponse.json({ error: 'Çox yanlış cəhd — yenidən göndərin' }, { status: 429 })
    }
    if (otp.code !== code) {
      await db.otpCode.update({ where: { id: otp.id }, data: { tries: otp.tries + 1 } })
      const left = 3 - (otp.tries + 1)
      return NextResponse.json(
        { error: `Kod yanlışdır — ${left > 0 ? `${left} cəhd qalıb` : 'yeni kod istəyin'}` },
        { status: 401 }
      )
    }

    // Kod düzgündür → hesab doğrulanır + token verilir
    await db.otpCode.update({ where: { id: otp.id }, data: { consumed: true } })
    if (!user.emailVerified) {
      await db.user.update({ where: { id: user.id }, data: { emailVerified: true } })
    }
    const token = randomBytes(24).toString('hex')
    await db.userToken.create({
      data: { userId: user.id, token, expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000) },
    })

    return NextResponse.json({ token, me: { ...toAuthUser(user), emailVerified: true } })
  } catch (e) {
    console.error('verify xətası:', e)
    return NextResponse.json({ error: 'Server xətası' }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'
