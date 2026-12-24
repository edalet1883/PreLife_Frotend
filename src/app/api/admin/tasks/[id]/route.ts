// PATCH  /api/admin/tasks/[id] — boss admin vəzifəni redaktə edir və ya deaktivləşdirir.
//   Gövdə: { title?, description?, role?, priority?, active? }
// DELETE /api/admin/tasks/[id] — vəzifəni silir (soft delete: active=false).
//   Keçmiş "tamamlandı" qeydləri tarixçədə qalır, yeni gedişat yazılmır.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authSpecialist } from '@/lib/auth'
import { logAction } from '@/lib/log'

const ROLE_PATTERN = /^(psixoloq|dietoloq|all)$/
const PRIORITY_PATTERN = /^(low|normal|high)$/

async function requireAdmin(req: NextRequest) {
  const me = await authSpecialist(req)
  if (!me) return { error: NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 }) }
  if (!me.isAdmin) return { error: NextResponse.json({ error: 'Bu bölmə yalnız baş admin üçündür' }, { status: 403 }) }
  return { me }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin(req)
  if (guard.error) return guard.error
  const { id } = await params
  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Gövdə boşdur' }, { status: 400 })

  const data: Record<string, unknown> = {}
  if (body.title !== undefined) {
    const t = String(body.title).trim()
    if (t.length < 3) return NextResponse.json({ error: 'Vəzifə adı ən azı 3 simvol olmalıdır' }, { status: 400 })
    data.title = t.slice(0, 160)
  }
  if (body.description !== undefined) {
    const d = String(body.description).trim()
    if (d.length < 3) return NextResponse.json({ error: 'Vəzifə izahını yazın' }, { status: 400 })
    data.description = d.slice(0, 1000)
  }
  if (body.role !== undefined) {
    const r = String(body.role)
    if (!ROLE_PATTERN.test(r)) return NextResponse.json({ error: 'Rol yanlışdır' }, { status: 400 })
    data.role = r
  }
  if (body.priority !== undefined) {
    const p = String(body.priority)
    if (!PRIORITY_PATTERN.test(p)) return NextResponse.json({ error: 'Prioritet yanlışdır' }, { status: 400 })
    data.priority = p
  }
  if (body.active !== undefined) data.active = Boolean(body.active)
  if (Object.keys(data).length === 0) return NextResponse.json({ error: 'Heç nə dəyişmədi' }, { status: 400 })

  const task = await db.workTask.update({ where: { id }, data })
  await logAction(guard.me!.id, null, 'work_task_edit', `Vəzifə yeniləndi: "${task.title}"${data.active === false ? ' (deaktiv)' : ''}`)
  return NextResponse.json({ task })
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin(req)
  if (guard.error) return guard.error
  const { id } = await params
  const task = await db.workTask.findUnique({ where: { id } })
  if (!task) return NextResponse.json({ error: 'Vəzifə tapılmadı' }, { status: 404 })
  // Soft delete — tarixçə (bitmiş işlər) qorunur
  const updated = await db.workTask.update({ where: { id }, data: { active: false } })
  await logAction(guard.me!.id, null, 'work_task_remove', `Vəzifə silindi: "${task.title}"`)
  return NextResponse.json({ task: updated })
}

export const dynamic = 'force-dynamic'
