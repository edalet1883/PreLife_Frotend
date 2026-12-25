// GET /api/admin/psy-approvals — baş adminə gözləyən doğrulamalar.
//   Psixoloq VƏ dietoloq doğrulamaları: yüklənmiş sənədlərin SİYAHISI görünür;
//   fayl məzmununu açmaq üçün /api/psy/docs?id= və ya /api/diet/docs?id=
//   (yalnız admin və sahib). Baş admin buradan verified=true verir
//   (PATCH /api/admin/users).
//   GİZLİLİK: baş admin yalnız toplam seans sayını görür; anketləri və
//   yemək planlarını GÖRMƏZ (yalnız danışan + öz dietoloqu).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const me = await requireAdmin(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız baş admin üçündür' }, { status: 403 })

  const psyPending = await db.psyProfile.findMany({
    where: { verified: false },
    include: {
      user: { select: { id: true, name: true, email: true, createdAt: true } },
      docs: { select: { id: true, name: true, mime: true, size: true, createdAt: true } },
    },
    orderBy: { updatedAt: 'desc' },
  })

  const psyVerified = await db.psyProfile.findMany({
    where: { verified: true },
    include: {
      user: { select: { id: true, name: true, email: true } },
      docs: { select: { id: true, name: true } },
    },
    orderBy: { updatedAt: 'desc' },
  })

  // Dietoloq doğrulamaları — psixoloq panelindəki HƏR ŞEY eyni
  const dietPending = await db.dietProfile.findMany({
    where: { verified: false, user: { role: 'dietoloq' } },
    include: {
      user: { select: { id: true, name: true, email: true, createdAt: true } },
      docs: { select: { id: true, name: true, mime: true, size: true, createdAt: true } },
    },
    orderBy: { updatedAt: 'desc' },
  })

  const dietVerified = await db.dietProfile.findMany({
    where: { verified: true, user: { role: 'dietoloq' } },
    include: {
      user: { select: { id: true, name: true, email: true } },
      docs: { select: { id: true, name: true } },
    },
    orderBy: { updatedAt: 'desc' },
  })

  // Toplam seans sayı — baş admin üçün yalnız rəqəm (psixoloq + diet görüşləri)
  const totalSessions = await db.session.count()

  return NextResponse.json({
    me,
    totalSessions,
    pending: psyPending.map((p) => ({
      profileId: p.id,
      userId: p.user.id,
      name: p.user.name,
      email: p.user.email,
      title: p.title,
      about: p.about,
      education: p.education,
      certificates: p.certificates,
      docs: p.docs,
    })),
    verified: psyVerified.map((p) => ({
      profileId: p.id,
      userId: p.user.id,
      name: p.user.name,
      title: p.title,
      docsCount: p.docs.length,
    })),
    dietPending: dietPending.map((p) => ({
      profileId: p.id,
      userId: p.user.id,
      name: p.user.name,
      email: p.user.email,
      title: p.title,
      about: p.about,
      education: p.education,
      certificates: p.certificates,
      expertise: p.expertise,
      docs: p.docs,
    })),
    dietVerified: dietVerified.map((p) => ({
      profileId: p.id,
      userId: p.user.id,
      name: p.user.name,
      title: p.title,
      docsCount: p.docs.length,
    })),
  })
}

export const dynamic = 'force-dynamic'
