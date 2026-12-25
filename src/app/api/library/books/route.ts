// /api/library/books — KÜTÜPHANE (bölmə 6).
//   GET    — ictimai: yalnız "Paylaşım izni var" (sharePermission=true) kitablar.
//            pdfData siyahıda GÖNDƏRİLMİR (həcm) — oxu/yüklə /file marşrutundan alınır.
//   POST   — kitab əlavə (baş admin + yarım admin) — ad, müəllif, üz qabığı,
//            açıqlama, xülasə, PDF (link VƏ YA fayl). Yayımlanmaz (sharePermission=false).
//   PATCH  — redaktə + "Paylaşım izni var" onayı (toggle sharePermission).
//            Onaysız kitab kataloqda GÖRÜNMƏZ.
//   DELETE — kitab sil.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'
import { LIBRARY_ROLES } from '@/lib/roles'

export async function GET(req: NextRequest) {
  const books = await db.book.findMany({
    where: { sharePermission: true },
    orderBy: { createdAt: 'desc' },
    include: { creator: { select: { name: true } } },
    take: 100,
  })
  return NextResponse.json({
    books: books.map((b) => ({
      id: b.id, title: b.title, author: b.author, cover: b.cover,
      description: b.description, summary: b.summary,
      hasPdf: Boolean(b.pdfUrl || b.pdfData),
      createdAt: b.createdAt,
    })),
  })
}

export async function POST(req: NextRequest) {
  const me = await requireRole(req, ...LIBRARY_ROLES)
  if (!me) return NextResponse.json({ error: 'Kitabxana yalnız baş admin və yarım admin üçündür' }, { status: 403 })
  const body = await req.json().catch(() => null)

  const title = String(body?.title ?? '').trim()
  const author = String(body?.author ?? '').trim()
  if (!title || !author) return NextResponse.json({ error: 'Kitab adı və müəllif tələb olunur' }, { status: 400 })

  const pdfData = typeof body?.pdfData === 'string' && body.pdfData.startsWith('data:application/pdf') ? body.pdfData.slice(0, 12_000_000) : ''
  const cover = typeof body?.cover === 'string' && (body.cover.startsWith('data:image/') || /^https?:\/\//.test(body.cover)) ? body.cover.slice(0, 2_000_000) : ''

  const book = await db.book.create({
    data: {
      title: title.slice(0, 200), author: author.slice(0, 140), cover,
      description: String(body?.description ?? '').slice(0, 2000),
      summary: String(body?.summary ?? '').slice(0, 4000),
      pdfUrl: /^https?:\/\//.test(String(body?.pdfUrl ?? '')) ? String(body.pdfUrl).slice(0, 500) : '',
      pdfData,
      sharePermission: false, // həmişə onaysız başlayır
      createdBy: me.id,
    },
  })
  return NextResponse.json({ book: { id: book.id, title: book.title, sharePermission: book.sharePermission } }, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const me = await requireRole(req, ...LIBRARY_ROLES)
  if (!me) return NextResponse.json({ error: 'Kitabxana yalnız baş admin və yarım admin üçündür' }, { status: 403 })
  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '')
  const book = await db.book.findUnique({ where: { id } })
  if (!book) return NextResponse.json({ error: 'Kitab tapılmadı' }, { status: 404 })

  const data: Record<string, unknown> = {}
  if (body?.title !== undefined) data.title = String(body.title).trim().slice(0, 200)
  if (body?.author !== undefined) data.author = String(body.author).trim().slice(0, 140)
  if (body?.description !== undefined) data.description = String(body.description).slice(0, 2000)
  if (body?.summary !== undefined) data.summary = String(body.summary).slice(0, 4000)
  if (body?.cover !== undefined) {
    const c = String(body.cover)
    data.cover = (c.startsWith('data:image/') || c.startsWith('/images/') || /^https?:\/\//.test(c)) ? c.slice(0, 2_000_000) : ''
  }
  if (body?.pdfUrl !== undefined) data.pdfUrl = /^https?:\/\//.test(String(body.pdfUrl)) ? String(body.pdfUrl).slice(0, 500) : ''
  if (typeof body?.pdfData === 'string' && body.pdfData.startsWith('data:application/pdf')) data.pdfData = body.pdfData.slice(0, 12_000_000)

  if (body?.sharePermission !== undefined) {
    data.sharePermission = Boolean(body.sharePermission)
    // Kitab onaylananda/geri alınınca yarım admin də bunu edə bilər (spec: baş admin VEYA yarım admin)
  }

  const updated = await db.book.update({ where: { id }, data })
  return NextResponse.json({ book: { id: updated.id, title: updated.title, sharePermission: updated.sharePermission } })
}

export async function DELETE(req: NextRequest) {
  const me = await requireRole(req, ...LIBRARY_ROLES)
  if (!me) return NextResponse.json({ error: 'Kitabxana yalnız baş admin və yarım admin üçündür' }, { status: 403 })
  const id = req.nextUrl.searchParams.get('id') ?? ''
  const book = await db.book.findUnique({ where: { id } })
  if (!book) return NextResponse.json({ error: 'Kitab tapılmadı' }, { status: 404 })
  await db.book.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}

export const dynamic = 'force-dynamic'
