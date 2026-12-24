// GET /api/work — "Öz İşim" bölməsi: giriş etmiş yetkiliyə öz rolunun
// vəzifələrini və ÖZ yazdığı gedişatları qaytarır.
//   • Boss admin üçün — bütün rolların vəzifələri (nəzarət üçün).
//   • Adi istifadəçi (girişsiz) — 401: bölmə görünmür, məzmun gəlmir.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authSpecialist } from '@/lib/auth'
import { ensureWorkTasksSeeded, roleTasksFilter } from '@/lib/work-tasks'

export async function GET(req: NextRequest) {
  const me = await authSpecialist(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız yetkililər üçündür' }, { status: 401 })

  // Standart vəzifələr hələ yazılmayıbsa (ilk açılış) — bir dəfəlik seed
  try {
    await ensureWorkTasksSeeded()
  } catch (e) {
    console.error('work-task seed xətası:', e)
  }

  // Boss admin bütün vəzifələri görür; adi yetkili — öz rolununkiləri
  const where = me.isAdmin ? { active: true } : roleTasksFilter(me.role)
  const tasks = await db.workTask.findMany({
    where,
    orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
    include: {
      updates: {
        orderBy: { createdAt: 'desc' },
        include: { specialist: { select: { name: true, role: true } } },
      },
    },
  })

  return NextResponse.json({
    me,
    tasks: tasks.map((t) => ({
      ...t,
      // hər yetkili öz "bitdi" vəziyyətini görür
      myUpdates: me.isAdmin ? [] : t.updates.filter((u) => u.specialistId === me.id),
    })),
  })
}

export const dynamic = 'force-dynamic'
