// /api/notifications — bildirişlər (giriş etmiş istənilən istifadəçi).
//   GET  — öz bildirişləri (son 50): { all, unread }
//   PATCH ?id=  — birini oxunmuş et; id=yoxdursa hamısını
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })

  const all = await db.notification.findMany({
    where: { userId: me.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })
  return NextResponse.json({ notifications: all, unread: all.filter((n) => !n.read).length })
}

export async function PATCH(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })

  const id = req.nextUrl.searchParams.get('id')
  if (id) {
    const n = await db.notification.findUnique({ where: { id } })
    if (!n || n.userId !== me.id) return NextResponse.json({ error: 'Bildiriş tapılmadı' }, { status: 404 })
    await db.notification.update({ where: { id }, data: { read: true } })
  } else {
    await db.notification.updateMany({ where: { userId: me.id, read: false }, data: { read: true } })
  }
  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
