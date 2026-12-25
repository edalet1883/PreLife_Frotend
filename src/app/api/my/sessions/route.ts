// GET  /api/my/sessions — müştərinin ÖZ görüşləri (psixoloq SEANSI + dietoloq GÖRÜŞÜ).
//   Yalnız özü görür — GİZLİLİK. Diet görüşlərində (kind="diet") dietoloqun
//   profil məlumatı (foto/unvan/müddət) DietProfile-dən oxunur.
// PATCH /api/my/sessions — müştəri görüşü ləğv edir: { id, action: "cancel" }.
//   QAYDA: yalnız ≥24 saat qalmış görüşü ləğv etmək olar; mütəxəssisə bildiriş gedir.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })

  const sessions = await db.session.findMany({
    where: { clientId: me.id },
    orderBy: [{ date: 'asc' }, { time: 'asc' }],
    include: { psychologist: { select: { id: true, name: true } } },
  })

  const profileByUser = new Map<string, { photo: string; title: string; durationMin: number }>()
  const psyIds = Array.from(new Set(sessions.filter((s) => s.kind !== 'diet').map((s) => s.psychologistId)))
  if (psyIds.length) {
    const profiles = await db.psyProfile.findMany({
      where: { userId: { in: psyIds } },
      select: { userId: true, photo: true, title: true, durationMin: true },
    })
    for (const p of profiles) profileByUser.set(p.userId, { photo: p.photo, title: p.title, durationMin: p.durationMin })
  }
  const dietIds = Array.from(new Set(sessions.filter((s) => s.kind === 'diet').map((s) => s.psychologistId)))
  if (dietIds.length) {
    const profiles = await db.dietProfile.findMany({
      where: { userId: { in: dietIds } },
      select: { userId: true, photo: true, title: true, durationMin: true },
    })
    for (const p of profiles) profileByUser.set(p.userId, { photo: p.photo, title: p.title, durationMin: p.durationMin })
  }

  return NextResponse.json({
    sessions: sessions.map((s) => ({
      id: s.id,
      kind: s.kind, // "psy" | "diet" — görünüş fərqli etiketləyir
      date: s.date,
      time: s.time,
      topic: s.topic,
      note: s.note,
      price: s.price,
      format: s.format,
      status: s.status,
      createdAt: s.createdAt,
      psyId: s.psychologist.id,
      psyName: s.psychologist.name,
      psyPhoto: profileByUser.get(s.psychologistId)?.photo ?? '',
      psyTitle: profileByUser.get(s.psychologistId)?.title ?? '',
      // Görüş müddəti — mütəxəssisin profilindən (Google Takvim bitiş vaxtı üçün)
      durationMin: profileByUser.get(s.psychologistId)?.durationMin ?? 50,
    })),
  })
}

export async function PATCH(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '')
  const action = String(body?.action ?? '')

  if (action !== 'cancel') {
    return NextResponse.json({ error: 'Bilinməyən əməliyyat' }, { status: 400 })
  }

  const s = await db.session.findUnique({ where: { id } })
  if (!s || s.clientId !== me.id) {
    return NextResponse.json({ error: 'Görüş tapılmadı' }, { status: 404 })
  }
  if (s.status !== 'accepted' && s.status !== 'pending') {
    return NextResponse.json({ error: 'Bu görüşü artıq ləğv etmək olmaz' }, { status: 409 })
  }

  // 24 SAAT QAYDASI: görüşə ≥24 saat qalıbsa ləğv edilə bilər
  const [y, mo, d] = s.date.split('-').map(Number)
  const [h, mi] = s.time.split(':').map(Number)
  const startAt = new Date(y, mo - 1, d, h, mi).getTime()
  const hoursLeft = (startAt - Date.now()) / 3600000
  if (hoursLeft < 24) {
    return NextResponse.json(
      { error: 'Görüşə 24 saatdan az qalıb — artıq ləğv etmək mümkün deyil. Mütəxəssislə birbaşa əlaqə saxlayın.' },
      { status: 409 }
    )
  }

  const updated = await db.session.update({
    where: { id },
    data: { status: 'cancelled', cancelledBy: 'client', cancelReason: body?.reason ? String(body.reason).slice(0, 300) : null },
  })

  // Mütəxəssisə (psixoloq / dietoloq) bildiriş
  await db.notification.create({
    data: {
      userId: s.psychologistId,
      title: s.kind === 'diet' ? 'Görüş ləğv edildi' : 'Seans ləğv edildi',
      body: `${me.name} ${s.date} ${s.time} ${s.kind === 'diet' ? 'görüşünü' : 'seansını'} ləğv etdi.`,
      sessionId: s.id,
    },
  }).catch(() => {})

  return NextResponse.json({ session: updated })
}

export const dynamic = 'force-dynamic'
