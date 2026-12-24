// PATCH /api/work/[id]/progress — yetkili vəzifə üzrə öz gedişatını yazır.
//   Gövdə: { done?: boolean, note?: string }
//   • done=true  → "Tamamlandı" işarəsi (yenidən açıla bilər: done=false)
//   • note       → qısa qeyd / izah (istəyə görə)
// Boss admin də nəzarət məqsədilə qeyd yaza bilər.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authSpecialist } from '@/lib/auth'
import { logAction } from '@/lib/log'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const me = await authSpecialist(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const { id } = await params
  const body = await req.json().catch(() => null)
  const done = typeof body?.done === 'boolean' ? body.done : null
  const note = body?.note ? String(body.note).slice(0, 500) : null
  if (done === null && !note) {
    return NextResponse.json({ error: 'Heç nə dəyişmədi' }, { status: 400 })
  }

  // Vəzifə varmı? (silinmiş — active=false — olsa da öz keçmiş qeydləri görünür)
  const task = await db.workTask.findUnique({ where: { id } })
  if (!task) return NextResponse.json({ error: 'Vəzifə tapılmadı' }, { status: 404 })
  // Adi yetkili yalnız öz roluna aid vəzifəyə yazır; admin hamısına
  if (!me.isAdmin && task.role !== 'all' && task.role !== me.role) {
    return NextResponse.json({ error: 'Bu vəzifə sizin rolunuza aid deyil' }, { status: 403 })
  }
  // Silinmiş vəzifəyə yeni gedişat yazılmaz
  if (!task.active && done !== null) {
    return NextResponse.json({ error: 'Vəzifə artıq aktiv deyil' }, { status: 409 })
  }

  const update = await db.workTaskUpdate.create({
    data: { taskId: id, specialistId: me.id, note, done: done ?? false },
  })

  if (done === true) {
    await logAction(me.id, null, 'work_done', `Vəzifə tamamlandı: "${task.title}"${note ? ` (qeyd: ${note})` : ''}`)
  } else if (note) {
    await logAction(me.id, null, 'work_note', `Vəzifəyə qeyd yazıldı: "${task.title}" — ${note}`)
  }

  return NextResponse.json({ update }, { status: 201 })
}

export const dynamic = 'force-dynamic'
