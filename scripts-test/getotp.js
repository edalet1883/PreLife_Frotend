// Test köməkçisi — bazadan ən son istifadə olunmamış OTP kodunu oxuyur.
// İstifadə: node scripts-test/getotp.js <email>
// (Modul yolu skriptin yerindən həll olunur — repo-nun node_modules qovluğundan)
const fs = require('node:fs')
const path = require('node:path')
const { PrismaClient } = require('@prisma/client')

// db.ts / seed.mjs ilə eyni fallback: DATABASE_URL yoxdursa və ya ölü
// yola işarə edirsə — repo kökündəki db/custom.db istifadə olunur
// (.env faylı olmayan təmiz klonlarda da işləsin deyə).
function resolveDbUrl() {
  const env = process.env.DATABASE_URL
  if (env) {
    const m = /^file:(.+)$/.exec(env)
    if (m) {
      const p = decodeURIComponent(m[1])
      if (path.isAbsolute(p)) {
        try {
          if (fs.existsSync(p) && fs.statSync(p).isFile()) return env
        } catch {}
      }
    }
  }
  const candidates = [
    path.join(process.cwd(), 'db', 'custom.db'),
    '/opt/render/project/src/db/custom.db',
  ]
  for (const c of candidates) {
    try {
      if (fs.existsSync(c) && fs.statSync(c).isFile()) return 'file:' + c
    } catch {}
  }
  return 'file:' + path.join(process.cwd(), 'db', 'custom.db')
}

const db = new PrismaClient({ datasourceUrl: resolveDbUrl() })

async function main() {
  const email = process.argv[2]
  if (!email) {
    console.log('')
    process.exit(1)
  }
  const otp = await db.otpCode.findFirst({
    where: { user: { email }, consumed: false },
    orderBy: { createdAt: 'desc' },
  })
  console.log(otp ? otp.code : '')
}

main().catch(() => { console.log(''); process.exit(1) }).finally(() => db.$disconnect())
