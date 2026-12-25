// /api/admin/users — BAŞ ADMIN üçün istifadəçi idarəsi.
//   GET  ?q= — bütün istifadəçilər (axtarış: ad/e-poçt); hər sətirdə:
//        rol, doğrulama vəziyyəti (psixoloq + dietoloq), TOPLAM seans sayı.
//   PATCH — { id, role?, verified? }  rol ver / geri al; onay ver.
//        • role: "user" | "psychologist" | "dietoloq" | "trainer" | "librarian"
//          — yetkili rolları yalnız admin verir (hər bölmənin yetkilisi).
//        • verified: true/false — profilin görünməsi və görüş qəbulu
//          (psixoloq → PsyProfile; dietoloq → DietProfile).
//        • admin rolunu yalnız öz hesabı daşıyır.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { STAFF_ROLES } from '@/lib/roles'

export async function GET(req: NextRequest) {
  const me = await requireAdmin(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız baş admin üçündür' }, { status: 403 })

  const q = (req.nextUrl.searchParams.get('q') ?? '').trim().toLowerCase()
  const users = await db.user.findMany({
    where: q
      ? { OR: [{ name: { contains: q } }, { email: { contains: q } }] }
      : undefined,
    select: {
      id: true, name: true, email: true, phone: true, role: true, emailVerified: true, createdAt: true,
      psyProfile: { select: { id: true, verified: true, title: true } },
      dietProfile: { select: { id: true, verified: true, title: true } },
      sessionsAsClient: { select: { id: true } },
      sessionsAsPsy: { select: { id: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 200,
  })

  return NextResponse.json({
    me,
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      emailVerified: u.emailVerified,
      createdAt: u.createdAt,
      psy: u.psyProfile ? { verified: u.psyProfile.verified, title: u.psyProfile.title } : null,
      diet: u.dietProfile ? { verified: u.dietProfile.verified, title: u.dietProfile.title } : null,
      totalSessions: u.sessionsAsClient.length + u.sessionsAsPsy.length, // baş admin üçün YALNIZ say
    })),
  })
}

export async function PATCH(req: NextRequest) {
  const me = await requireAdmin(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız baş admin üçündür' }, { status: 403 })

  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '')
  if (!id) return NextResponse.json({ error: 'İstifadəçi id tələb olunur' }, { status: 400 })

  const target = await db.user.findUnique({ where: { id } })
  if (!target) return NextResponse.json({ error: 'İstifadəçi tapılmadı' }, { status: 404 })
  if (target.id === me.id) {
    return NextResponse.json({ error: 'Öz rolunuzu dəyişə bilməzsiniz' }, { status: 400 })
  }

  const data: Record<string, string | boolean> = {}

  // Rol ver / geri al
  if (body.role !== undefined) {
    const role = String(body.role)
    const allowed = ['user', ...STAFF_ROLES]
    if (!allowed.includes(role)) {
      return NextResponse.json({ error: 'Rol yanlışdır (user / psychologist / dietoloq / trainer / librarian)' }, { status: 400 })
    }
    data.role = role
    if (role === 'psychologist') {
      // Psixoloq olarkən profil yoxdursa — boş profil açılır
      await db.psyProfile.upsert({ where: { userId: id }, create: { userId: id }, update: {} })
    }
    if (role === 'dietoloq') {
      // Dietoloq olarkən profil yoxdursa — boş profil açılır
      await db.dietProfile.upsert({ where: { userId: id }, create: { userId: id }, update: {} })
    }
  }

  // Doğrulama onayı / geri alınması (psixoloq → PsyProfile; dietoloq → DietProfile)
  if (body.verified !== undefined) {
    if (target.role === 'psychologist') {
      const profile = await db.psyProfile.findUnique({ where: { userId: id } })
      if (!profile) return NextResponse.json({ error: 'Psixoloq profili tapılmadı' }, { status: 404 })
      await db.psyProfile.update({ where: { userId: id }, data: { verified: Boolean(body.verified) } })
    } else if (target.role === 'dietoloq') {
      const profile = await db.dietProfile.findUnique({ where: { userId: id } })
      if (!profile) return NextResponse.json({ error: 'Dietoloq profili tapılmadı' }, { status: 404 })
      await db.dietProfile.update({ where: { userId: id }, data: { verified: Boolean(body.verified) } })
    } else {
      return NextResponse.json({ error: 'Doğrulama yalnız psixoloq və dietoloqlar üçündür' }, { status: 400 })
    }

    // Mütəxəssisə bildiriş
    await db.notification.create({
      data: {
        userId: id,
        title: body.verified ? 'Profiliniz təsdiqləndi ✓' : 'Profil doğrulaması geri alındı',
        body: body.verified
          ? 'Profiliniz artıq kataloqda görünür və görüş qəbul edə bilərsiniz.'
          : 'Profiliniz müvəqqəti gizlədilib — zəhmət olmasa sənədlərinizi yenidən yoxlayın.',
      },
    }).catch(() => {})
  }

  if (Object.keys(data).length) {
    await db.user.update({ where: { id }, data })
  }

  const updated = await db.user.findUnique({ where: { id }, include: { psyProfile: true, dietProfile: true } })
  return NextResponse.json({
    ok: true,
    user: {
      id: updated!.id, name: updated!.name, email: updated!.email, role: updated!.role,
      psy: updated!.psyProfile ? { verified: updated!.psyProfile.verified, title: updated!.psyProfile.title } : null,
      diet: updated!.dietProfile ? { verified: updated!.dietProfile.verified, title: updated!.dietProfile.title } : null,
    },
  })
}

export const dynamic = 'force-dynamic'
