// Test köməkçisi — bazadan ən son istifadə olunmamış OTP kodunu oxuyur.
// İstifadə: node scripts-test/getotp.js <email>
// (Modul yolu skriptin yerindən həll olunur — repo-nun node_modules qovluğundan)
const { PrismaClient } = require('@prisma/client')
const db = new PrismaClient()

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
