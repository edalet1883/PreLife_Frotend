import fs from 'node:fs'
import path from 'node:path'
import { PrismaClient } from '@prisma/client'

/**
 * SQLite fayl yolunu çevirir: "file:/abs/path/custom.db" → "/abs/path/custom.db".
 * Yalnız mütləq yollar üçün; nisbi yol qaytarılmır.
 */
function fileUrlToPath(url: string): string | null {
  const m = /^file:(.+)$/.exec(url)
  if (!m) return null
  let p = m[1]
  // Windows tipli "file:///C:/..." da dəstəklənir; mütləq yol tələb olunur
  p = decodeURIComponent(p)
  if (!path.isAbsolute(p)) return null
  return p
}

/**
 * DATABASE_URL-in arxasında real, mövcud bir db faylı varmı?
 * Render kimi mühitlərdə köhnə .env-dən qalan ÖLÜ mütləq yollar
 * (məs. file:/home/z/my-project/db/custom.db) burada tutulur.
 */
function urlPointsToExistingFile(url: string | undefined): url is string {
  if (!url) return false
  const p = fileUrlToPath(url)
  if (!p) return false
  try {
    return fs.existsSync(p) && fs.statSync(p).isFile()
  } catch {
    return false
  }
}

// DATABASE_URL yalnız ARXASINDA REAL FAYL OLDUĞUNDA qəbul olunur.
// Əks halda namizəd yollar sırayla yoxlanılır (lokal dev, sandbox,
// Render-in standalone maketi). Sonuncu namizəd həmişə mövcuddursa
// onu qaytarır, yoxsa default db/ yolunu istifadə edir (ilk açılışda
// prisma db push/seed hazırlayır).
function resolveDbUrl(): string {
  if (urlPointsToExistingFile(process.env.DATABASE_URL)) {
    return process.env.DATABASE_URL
  }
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
