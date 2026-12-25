// GET /api/psychologists — istifadəçi üçün psixoloq kataloqu.
//   YALNIZ verified=true (admin onaylı) profillər görünür — GİZLİLİK: e-poçt/telefon YOX.
//   Filtrlər (?q=&tag=&format=&lang=&maxPrice=&age=&therapy=):
//     q — ad/unvan/ixtisas axtarışı; tag — ixtisas sahəsi
//     format — online | inperson | both (terapiya formatı: sessionFormat)
//     lang — dil; maxPrice — maksimum qiymət; age — yaş qrupu; therapy — bireysel/çift
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams
  const q = (sp.get('q') ?? '').trim().toLowerCase()
  const tag = (sp.get('tag') ?? '').trim().toLowerCase()
  const format = sp.get('format') ?? ''
  const lang = (sp.get('lang') ?? '').trim().toLowerCase()
  const maxPrice = Number(sp.get('maxPrice') ?? 0)
  const age = (sp.get('age') ?? '').trim().toLowerCase()
  const therapy = sp.get('therapy') ?? ''

  const profiles = await db.psyProfile.findMany({
    // ROL YOXLAMASI: psixoloq rolu geri alınılan istifadəçinin profili
    // verified=true olsa belə kataloqda GÖRÜNMƏR.
    where: { verified: true, user: { role: 'psychologist' } },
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
      tags: p.tags ? p.tags.split(',').filter(Boolean) : [],
      methods: p.methods ? p.methods.split(',').filter(Boolean) : [],
      ageGroups: p.ageGroups ? p.ageGroups.split(',').filter(Boolean) : [],
      therapyFormat: p.therapyFormat,
      sessionFormat: p.sessionFormat,
      address: p.sessionFormat === 'inperson' || p.sessionFormat === 'both' ? p.address : '',
      languages: p.languages ? p.languages.split(',').filter(Boolean) : [],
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
      if (q && !(`${p.name} ${p.title} ${p.tags.join(' ')}`.toLowerCase().includes(q))) return false
      if (tag && !p.tags.some((t) => t.toLowerCase().includes(tag))) return false
      if (format === 'online' && !['online', 'both'].includes(p.sessionFormat)) return false
      if (format === 'inperson' && !['inperson', 'both'].includes(p.sessionFormat)) return false
      if (therapy === 'individual' && p.therapyFormat === 'couple') return false
      if (therapy === 'couple' && !['couple', 'both'].includes(p.therapyFormat)) return false
      if (lang && !p.languages.some((l) => l.toLowerCase().includes(lang))) return false
      if (maxPrice > 0 && p.price > maxPrice) return false
      if (age && !p.ageGroups.some((a) => a.toLowerCase().includes(age))) return false
      return true
    })

  return NextResponse.json({ psychologists: rows })
}

export const dynamic = 'force-dynamic'
