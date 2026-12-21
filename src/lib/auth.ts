// Kabinet auth yardımcısı — Authorization: Bearer token → Specialist.
// Token cədvəldə axtarılır, vaxtı bitibsə ləğv olunmur (silinir) və null qaytarır.
import type { NextRequest } from 'next/server'
import { db } from '@/lib/db'

export async function authSpecialist(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim()
  if (!token) return null
  const row = await db.token.findUnique({ where: { token }, include: { specialist: true } })
  if (!row) return null
  if (row.expiresAt < new Date()) {
    await db.token.delete({ where: { id: row.id } }).catch(() => {})
    return null
  }
  const sp = row.specialist
  return { id: sp.id, name: sp.name, role: sp.role, title: sp.title, photo: sp.photo, email: sp.email, price: sp.price, isAdmin: sp.isAdmin, meetLink: sp.meetLink }
}
