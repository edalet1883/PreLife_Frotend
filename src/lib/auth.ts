// Auth yardımcısı — User əsaslı yeni sistem.
//   • Authorization: Bearer <token> → UserToken → User
//   • Rol yoxlamaları: requireUser / requirePsychologist / requireRole / requireAdmin
// Hər yetkili YALNIZ öz məlumatlarını görür — hər API öz where şərtini yazır.
import type { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import type { User } from '@prisma/client'

export interface AuthUser {
  id: string
  email: string
  name: string
  phone: string | null
  role: string
  gender: string | null
  emailVerified: boolean
}

export function toAuthUser(u: User): AuthUser {
  return { id: u.id, email: u.email, name: u.name, phone: u.phone, role: u.role, gender: u.gender, emailVerified: u.emailVerified }
}

/** Token-dən hazırkı istifadəçini tapır (vaxtı bitibsə null). */
export async function authUser(req: NextRequest): Promise<AuthUser | null> {
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim()
  if (!token) return null
  const row = await db.userToken.findUnique({ where: { token }, include: { user: true } })
  if (!row) return null
  if (row.expiresAt < new Date()) {
    await db.userToken.delete({ where: { id: row.id } }).catch(() => {})
    return null
  }
  return toAuthUser(row.user)
}

/** Psixoloq rolunu tələb edir. */
export async function requirePsychologist(req: NextRequest): Promise<AuthUser | null> {
  const me = await authUser(req)
  if (!me || me.role !== 'psychologist') return null
  return me
}

/** Dietoloq rolunu tələb edir. */
export async function requireDietitian(req: NextRequest): Promise<AuthUser | null> {
  const me = await authUser(req)
  if (!me || me.role !== 'dietoloq') return null
  return me
}

/** Verilmiş rollardan birini tələb edir (yeni bölmələrin qoruqları üçün). */
export async function requireRole(req: NextRequest, ...roles: string[]): Promise<AuthUser | null> {
  const me = await authUser(req)
  if (!me || !roles.includes(me.role)) return null
  return me
}

/** Baş admin rolunu tələb edir. */
export async function requireAdmin(req: NextRequest): Promise<AuthUser | null> {
  const me = await authUser(req)
  if (!me || me.role !== 'admin') return null
  return me
}
