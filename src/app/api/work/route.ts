// GET /api/work — "Öz İşim" vəzifələri.
//   • Yetkililər (psixoloq / dietoloq / trainer / librarian): öz rolunun
//     vəzifələri + "all" vəzifələri + öz gedişatı.
//   • Baş admin: bütün vəzifələr (nəzarət) + admin tabları üçün məlumat.
//   • Adi istifadəçi (rol "user"): 403 — panel görünmür.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authUser } from '@/lib/auth'
import { ensureWorkTasksSeeded, roleTasksFilter } from '@/lib/work-tasks'

export async function GET(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız yetkililər üçündür' }, { status: 401 })
  if (me.role === 'user') return NextResponse.json({ error: 'Bu bölmə yalnız yetkililər üçündür' }, { status: 403 })

  try {
    await ensureWorkTasksSeeded()
  } catch (e) {
    console.error('work-task seed xətası:', e)
  }

  const isAdmin = me.role === 'admin'
  const where = isAdmin ? { active: true } : roleTasksFilter(me.role)
  const tasks = await db.workTask.findMany({
    where,
    orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
    include: {
      updates: {
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true, role: true } } },
      },
    },
  })

  return NextResponse.json({
    me,
    tasks: tasks.map((t) => ({
      ...t,
      myUpdates: isAdmin ? [] : t.updates.filter((u) => u.userId === me.id),
    })),
  })
}

export const dynamic = 'force-dynamic'
