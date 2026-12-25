// PATCH /api/work/[id]/progress — vəzifə gedişatı (yalnız öz adından).
//   Gövdə: { done?, note? }
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authUser } from '@/lib/auth'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  if (me.role === 'user') return NextResponse.json({ error: 'Bu bölmə yalnız psixoloqlar üçündür' }, { status: 403 })

  const { id } = await params
  const task = await db.workTask.findUnique({ where: { id } })
  if (!task || !task.active) return NextResponse.json({ error: 'Vəzifə tapılmadı' }, { status: 404 })

  const body = await req.json().catch(() => null)
  const done = body?.done !== undefined ? Boolean(body.done) : false
  const note = body?.note ? String(body.note).slice(0, 500) : null

  const update = await db.workTaskUpdate.create({
    data: { taskId: id, userId: me.id, done, note },
  })
  return NextResponse.json({ update })
}

export const dynamic = 'force-dynamic'
