// DELETE /api/admin/tasks/[id] — baş admin vəzifəni silir (yalnız admin).
//   Vəzifəyə bağlı gedişat qeydləri (WorkTaskUpdate) birlikdə silinir.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const me = await requireAdmin(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız baş admin üçündür' }, { status: 403 })

  const { id } = await params
  const task = await db.workTask.findUnique({ where: { id } })
  if (!task) return NextResponse.json({ error: 'Vəzifə tapılmadı' }, { status: 404 })

  // Əvvəlcə gedişat qeydlərini sil, sonra vəzifənin özünü
  await db.workTaskUpdate.deleteMany({ where: { taskId: id } })
  await db.workTask.delete({ where: { id } })

  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
