// GET /api/dietitians — istifadəçi üçün dietoloq kataloqu.
//   YALNIZ verified=true (admin onaylı) + rolü dietoloq olan profillər görünür.
//   Filtrlər (?q=&expertise=&format=&lang=&maxPrice=):
//     q — ad/unvan/uzmanlık axtarışı; expertise — uzmanlık açar sözü
//     format — online | inperson; lang — dil; maxPrice — maksimum qiymət.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { splitList } from '@/lib/diet'

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams
  const q = (sp.get('q') ?? '').trim().toLowerCase()
  const expertise = (sp.get('expertise') ?? '').trim().toLowerCase()
  const format = sp.get('format') ?? ''
  const lang = (sp.get('lang') ?? '').trim().toLowerCase()
  const maxPrice = Number(sp.get('maxPrice') ?? 0)

  const profiles = await db.dietProfile.findMany({
    // ROL YOXLAMASI: dietoloq rolu geri alınılan istifadəçinin profili
    // verified=true olsa belə kataloqda GÖRÜNMƏZ.
    where: { verified: true, user: { role: 'dietoloq' } },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { price: 'asc' },
  })

  const rows = profiles
    .map((p) => ({
      id: p.id,
      userId: p.user.id,
      name: p.user.name,
      photo: p.photo,
      title: p.title,
      about: p.about,
      education: p.education,
      certificates: p.certificates,
      expertise: splitList(p.expertise),
      sessionFormat: p.sessionFormat,
      address: p.sessionFormat === 'inperson' || p.sessionFormat === 'both' ? p.address : '',
      languages: splitList(p.languages),
      price: p.price,
      firstPrice: p.firstPrice,
      durationMin: p.durationMin,
      instagram: p.instagram,
      whatsapp: p.whatsapp,
      linkedin: p.linkedin,
      youtube: p.youtube,
      web: p.web,
    }))
    .filter((p) => {
      if (q && !(`${p.name} ${p.title} ${p.expertise.join(' ')}`.toLowerCase().includes(q))) return false
      if (expertise && !p.expertise.some((e) => e.toLowerCase().includes(expertise))) return false
      if (format === 'online' && !['online', 'both'].includes(p.sessionFormat)) return false
      if (format === 'inperson' && !['inperson', 'both'].includes(p.sessionFormat)) return false
      if (lang && !p.languages.some((l) => l.toLowerCase().includes(lang))) return false
      if (maxPrice > 0 && p.price > maxPrice) return false
      return true
    })

  return NextResponse.json({ dietitians: rows })
}

export const dynamic = 'force-dynamic'
