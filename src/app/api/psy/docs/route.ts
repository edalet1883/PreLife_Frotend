// /api/psy/docs — psixoloqun diploma/sertifikatları.
//   POST   — yeni sənəd yüklə (base64 dataURL; yalnız öz profili).
//            Gövdə: { name, mime, size, dataUrl }
//   DELETE  — sənədi sil (?id=..; yalnız öz sənədi).
//   GET ?id= — sənədin məzmununu aç (yalnız psixoloq özü VƏ baş admin).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requirePsychologist, authUser } from '@/lib/auth'

const MAX_SIZE = 3 * 1024 * 1024 // 3 MB
const ALLOWED_MIME = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']

export async function POST(req: NextRequest) {
  const me = await requirePsychologist(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız psixoloqlar üçündür' }, { status: 403 })

  const body = await req.json().catch(() => null)
  const name = String(body?.name ?? 'sened.pdf').slice(0, 120)
  const mime = String(body?.mime ?? 'application/pdf')
  const size = Number(body?.size ?? 0)
  const dataUrl = String(body?.dataUrl ?? '')

  if (!ALLOWED_MIME.includes(mime)) {
    return NextResponse.json({ error: 'Yalnız PDF, JPG, PNG və ya WEBP formatına icazə verilir' }, { status: 400 })
  }
  if (!dataUrl.startsWith('data:') || size > MAX_SIZE) {
    return NextResponse.json({ error: 'Fayl həcmi 3 MB-dan çox olmamalıdır' }, { status: 400 })
  }

  // Profili yoxdurusa yarat
  const profile = await db.psyProfile.upsert({
    where: { userId: me.id },
    create: { userId: me.id },
    update: {},
  })

  const doc = await db.psyDoc.create({
    data: { profileId: profile.id, userId: me.id, name, mime, size, dataUrl },
  })
  return NextResponse.json({ doc: { id: doc.id, name: doc.name, mime: doc.mime, size: doc.size, createdAt: doc.createdAt } }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const me = await requirePsychologist(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız psixoloqlar üçündür' }, { status: 403 })
  const id = req.nextUrl.searchParams.get('id') ?? ''
  const doc = await db.psyDoc.findUnique({ where: { id } })
  if (!doc || doc.userId !== me.id) {
    return NextResponse.json({ error: 'Sənəd tapılmadı' }, { status: 404 })
  }
  await db.psyDoc.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}

// GET ?id= — sənədin məzmunu: yalnız sahibi və baş admin görür (GİZLİLİK)
export async function GET(req: NextRequest) {
  const me = await authUser(req)
  if (!me) return NextResponse.json({ error: 'Giriş lazımdır' }, { status: 401 })
  const id = req.nextUrl.searchParams.get('id') ?? ''
  const doc = await db.psyDoc.findUnique({ where: { id } })
  if (!doc) return NextResponse.json({ error: 'Sənəd tapılmadı' }, { status: 404 })
  if (me.role !== 'admin' && doc.userId !== me.id) {
    return NextResponse.json({ error: 'Bu sənədə icazəniz yoxdur' }, { status: 403 })
  }
  return NextResponse.json({ doc })
}

export const dynamic = 'force-dynamic'
