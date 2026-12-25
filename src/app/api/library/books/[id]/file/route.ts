// /api/library/books/[id]/file — kitabın PDF-i.
//   GET — icazə: kitab YAYINLANIBSA (sharePermission=true) hər kəs oxuya/endirə bilər.
//        Hələ onaysızdırsa yalnız baş admin + yarım admin görür.
// Cavab: { pdf: dataUrl | pdfUrl } — istifadəçi brauzerdə açır/endirir.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'
import { LIBRARY_ROLES } from '@/lib/roles'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const book = await db.book.findUnique({ where: { id } })
  if (!book) return NextResponse.json({ error: 'Kitab tapılmadı' }, { status: 404 })

  if (!book.sharePermission) {
    const me = await requireRole(req, ...LIBRARY_ROLES)
    if (!me) return NextResponse.json({ error: 'Bu kitab hələ yayımlanıb — "Paylaşım izni" gözləyir' }, { status: 403 })
  }

  if (!book.pdfData && !book.pdfUrl) {
    return NextResponse.json({ error: 'Bu kitab üçün PDF əlavə edilməyib' }, { status: 404 })
  }

  return NextResponse.json({ pdf: book.pdfData || book.pdfUrl, isLink: !book.pdfData })
}

export const dynamic = 'force-dynamic'
