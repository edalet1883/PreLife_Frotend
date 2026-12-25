// /api/library/manage — KİTABXANA İDARƏSİ (baş admin + yarım admin).
//   GET — BÜTÜN kitablar (onaysızlar da dahil) — idarə paneli üçün.
//   POST/PATCH/DELETE — ../books marşrutundakı eyni qorunmuş handler-lər.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'
import { LIBRARY_ROLES } from '@/lib/roles'
import { POST as booksPost, PATCH as booksPatch, DELETE as booksDelete } from '../books/route'

export async function GET(req: NextRequest) {
  const me = await requireRole(req, ...LIBRARY_ROLES)
  if (!me) return NextResponse.json({ error: 'Kitabxana yalnız baş admin və yarım admin üçündür' }, { status: 403 })

  const books = await db.book.findMany({
    orderBy: { createdAt: 'desc' },
    take: 200,
  })

  return NextResponse.json({
    books: books.map((b) => ({
      id: b.id, title: b.title, author: b.author, cover: b.cover,
      description: b.description, summary: b.summary, pdfUrl: b.pdfUrl,
      sharePermission: b.sharePermission, hasPdf: Boolean(b.pdfUrl || b.pdfData),
    })),
  })
}

export const POST = booksPost
export const PATCH = booksPatch
export const DELETE = booksDelete

export const dynamic = 'force-dynamic'
