// POST /api/admin/tasks — baş admin yeni "Öz İşim" vəzifəsi yaradır.
//   Gövdə: { role, title, description, priority? }
//   • role: "psychologist" | "dietoloq" | "trainer" | "librarian" | "all" — hansı yetkili üçün
//   • Yalnız baş admin yarada bilər (requireAdmin).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

const ROLES = ['psychologist', 'dietoloq', 'trainer', 'librarian', 'all']
const PRIORITIES = ['low', 'normal', 'high']

export async function POST(req: NextRequest) {
  const me = await requireAdmin(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız baş admin üçündür' }, { status: 403 })

  const body = await req.json().catch(() => null)
  const role = String(body?.role ?? '')
  const title = String(body?.title ?? '').trim()
  const description = String(body?.description ?? '').trim()
  const priority = String(body?.priority ?? 'normal')

  if (!ROLES.includes(role)) {
    return NextResponse.json({ error: 'Rol yanlışdır (psychologist / dietoloq / trainer / librarian / all)' }, { status: 400 })
  }
  if (title.length < 3) {
    return NextResponse.json({ error: 'Vəzifənin adı ən azı 3 simvol olmalıdır' }, { status: 400 })
  }
  if (!description) {
    return NextResponse.json({ error: 'Vəzifənin izahı tələb olunur' }, { status: 400 })
  }

  const task = await db.workTask.create({
    data: {
      id: `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      role,
      title: title.slice(0, 160),
      description: description.slice(0, 1000),
      priority: PRIORITIES.includes(priority) ? priority : 'normal',
      createdBy: me.id,
    },
  })

  return NextResponse.json({ task }, { status: 201 })
}

export const dynamic = 'force-dynamic'
