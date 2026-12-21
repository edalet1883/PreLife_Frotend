// GET /api/specialists — demo hesablar siyahısı (giriş kartında göstərilir).
// E-poçt + peşə + meet linki — parol heç vaxt qaytarılmır.
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  const list = await db.specialist.findMany({
    where: { isAdmin: false },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      title: true,
      price: true,
    },
    orderBy: [{ role: 'asc' }, { name: 'asc' }],
  })
  return NextResponse.json({ specialists: list })
}

export const dynamic = 'force-dynamic'
