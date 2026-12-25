// /api/my/profile — istifadənin ÖZ profili (adi məlumatlar).
//   PATCH { name?, phone?, gender? } — gender ("kisi"|"qadin") oxu dairələrinin
//   gender qaydası üçün profildə seçilir.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authUser, toAuthUser } from '@/lib/auth'

export async function PATCH(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const body = await req.json().catch(() => null)

  const data: Record<string, unknown> = {}
  if (body?.name !== undefined) {
    const name = String(body.name).trim()
    if (name.length < 2) return NextResponse.json({ error: 'Ad ən azı 2 hərf olmalıdır' }, { status: 400 })
    data.name = name.slice(0, 80)
  }
  if (body?.phone !== undefined) data.phone = String(body.phone).trim().slice(0, 30) || null
  if (body?.gender !== undefined) {
    const g = String(body.gender)
    if (g && !['kisi', 'qadin'].includes(g)) return NextResponse.json({ error: 'Cinsiyyət: kisi / qadin' }, { status: 400 })
    data.gender = g || null
  }

  if (Object.keys(data).length === 0) return NextResponse.json({ error: 'Dəyişiklik yoxdur' }, { status: 400 })
  const updated = await db.user.update({ where: { id: me.id }, data })
  return NextResponse.json({ me: toAuthUser(updated) })
}

export const dynamic = 'force-dynamic'
