// GET /api/admin/psy-approvals — baş adminə gözləyən psixoloq doğrulamaları.
//   Psixoloqun yüklədiyi diplom/sertifikatların SİYAHISI (ad, ölçü) görünür;
//   fayl məzmununu açmaq üçün /api/psy/docs?id= (yalnız admin və sahib).
//   Baş admin buradan verified=true verir (PATCH /api/admin/users).
//   GİZLİLİK: baş admin yalnız toplam seans sayını görür (users API-də).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const me = await requireAdmin(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız baş admin üçündür' }, { status: 403 })

  const pending = await db.psyProfile.findMany({
    where: { verified: false },
    include: {
      user: { select: { id: true, name: true, email: true, createdAt: true } },
      docs: { select: { id: true, name: true, mime: true, size: true, createdAt: true } },
    },
    orderBy: { updatedAt: 'desc' },
  })

  const verifiedList = await db.psyProfile.findMany({
    where: { verified: true },
    include: {
      user: { select: { id: true, name: true, email: true } },
      docs: { select: { id: true, name: true } },
    },
    orderBy: { updatedAt: 'desc' },
  })

  // Toplam seans sayı — baş admin üçün yalnız rəqəm
  const totalSessions = await db.session.count()

  return NextResponse.json({
    me,
    totalSessions,
    pending: pending.map((p) => ({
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
    verified: verifiedList.map((p) => ({
      profileId: p.id,
      userId: p.user.id,
      name: p.user.name,
      title: p.title,
      docsCount: p.docs.length,
    })),
  })
}

export const dynamic = 'force-dynamic'
