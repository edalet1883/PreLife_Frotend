import fs from 'node:fs'
import path from 'node:path'
import { PrismaClient } from '@prisma/client'

// DATABASE_URL təyin olunmayıbsa — mövcud db faylını axtarır
// (lokal dev, sandbox və Render-in standart repo yolu /opt/render/project/src)
function resolveDbUrl(): string {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL
  const candidates = [
    path.join(process.cwd(), 'db', 'custom.db'),
    '/opt/render/project/src/db/custom.db',
  ]
  for (const c of candidates) {
    try {
      if (fs.existsSync(c)) return 'file:' + c
    } catch {
      // yoxlama alınmadı — növbəti namizədə keç
    }
  }
  return 'file:' + path.join(process.cwd(), 'db', 'custom.db')
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: resolveDbUrl(),
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['query', 'error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
