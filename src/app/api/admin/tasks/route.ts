// /api/admin/tasks — BOSS ADMIN üçün vəzifə idarəsi.
//   GET  — bütün vəzifələr (aktiv + silinmiş) rollar üzrə, hər vəzifə üçün
//          kimlərin nə vaxt "tamamlandı" etdiyi də daxil.
//   POST — yeni vəzifə yarat: { role, title, description, priority? }
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authSpecialist } from '@/lib/auth'
import { logAction } from '@/lib/log'
import { ensureWorkTasksSeeded } from '@/lib/work-tasks'

const ROLE_PATTERN = /^(psixoloq|dietoloq|all)$/
const PRIORITY_PATTERN = /^(low|normal|high)$/

export async function GET(req: NextRequest) {
  const me = await authSpecialist(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  if (!me.isAdmin) return NextResponse.json({ error: 'Bu bölmə yalnız baş admin üçündür' }, { status: 403 })

  try {
    await ensureWorkTasksSeeded()
  } catch (e) {
    console.error('work-task seed xətası:', e)
  }

  const tasks = await db.workTask.findMany({
    orderBy: [{ active: 'desc' }, { priority: 'desc' }, { createdAt: 'asc' }],
    include: {
      updates: {
        orderBy: { createdAt: 'desc' },
        take: 50,
        include: { specialist: { select: { name: true, role: true, photo: true } } },
      },
    },
  })
  return NextResponse.json({ me, tasks })
}

export async function POST(req: NextRequest) {
  const me = await authSpecialist(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  if (!me.isAdmin) return NextResponse.json({ error: 'Bu bölmə yalnız baş admin üçündür' }, { status: 403 })

  const body = await req.json().catch(() => null)
  const role = String(body?.role ?? '')
  const title = String(body?.title ?? '').trim()
  const description = String(body?.description ?? '').trim()
  const priority = body?.priority ? String(body.priority) : 'normal'

  if (!ROLE_PATTERN.test(role)) {
    return NextResponse.json({ error: 'Rol yanlışdır: psixoloq, dietoloq və ya all (hamısı)' }, { status: 400 })
  }
  if (title.length < 3) {
    return NextResponse.json({ error: 'Vəzifə adı ən azı 3 simvol olmalıdır' }, { status: 400 })
  }
  if (description.length < 3) {
    return NextResponse.json({ error: 'Vəzifə izahını yazın — yetkili nə edəcəyini bilməlidir' }, { status: 400 })
  }
  if (!PRIORITY_PATTERN.test(priority)) {
    return NextResponse.json({ error: 'Prioritet yanlışdır: low, normal və ya high' }, { status: 400 })
  }

  const task = await db.workTask.create({
    data: { role, title: title.slice(0, 160), description: description.slice(0, 1000), priority, createdBy: me.id },
  })
  await logAction(me.id, null, 'work_task_new', `Yeni vəzifə yaradıldı (${role === 'all' ? 'hamısı' : role}): "${task.title}"`)
  return NextResponse.json({ task }, { status: 201 })
}

export const dynamic = 'force-dynamic'
