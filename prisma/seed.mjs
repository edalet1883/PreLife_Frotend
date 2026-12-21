// PreLife — kabinet seed: data.ts-dəki mütəxəssisləri Specialist cədvəlinə yazır.
// Parol hamısı "1111" (demo). İşə salma: node prisma/seed.mjs
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

// data.ts-dən PSIXOLOQLAR + DIETITIANS siyahılarını regex ilə çəkirik
// (tsx import-etmək tələb etməmək üçün — sadə parser).
const src = readFileSync('src/lib/data.ts', 'utf8')

function grabArray(name) {
  const i = src.indexOf(`export const ${name}`)
  if (i < 0) return []
  // Tip yazılışındakı [] bracket-ini deyil, təyinatdakı massivi tap:
  // "export const X: Tip[] = [" — '='-dən sonrakı ilk '[' massivin özüdür.
  const eq = src.indexOf('=', i)
  const start = src.indexOf('[', eq)
  let depth = 0, end = -1
  for (let j = start; j < src.length; j++) {
    if (src[j] === '[') depth++
    if (src[j] === ']') {
      depth--
      if (depth === 0) { end = j; break }
    }
  }
  const body = src.slice(start, end + 1)
  // obyekt blokları: { ... } — sadə brace dərinliyi ilə
  const items = []
  let d = 0, cur = ''
  for (const ch of body) {
    if (ch === '{') { d++; if (d === 1) { cur = ''; continue } }
    if (ch === '}') { d--; if (d === 0) { items.push(cur); continue } }
    if (d >= 1) cur += ch
  }
  return items.map(parseObj)
}

function parseObj(body) {
  const out = {}
  // sətir-sətir: key: 'value' | key: number
  const re = /(\w+):\s*(?:'([^']*)'|"([^"]*)"|(\d+(?:\.\d+)))/g
  let m
  while ((m = re.exec(body))) out[m[1]] = m[4] !== undefined ? Number(m[4]) : (m[2] ?? m[3])
  return out
}

const psy = grabArray('PSIXOLOQLAR')
const diet = grabArray('DIETITIANS')
console.log(`tapıldı: ${psy.length} psixoloq, ${diet.length} dietoloq`)

// E-poçt ünvanı: id-dən (məs. aysu → aysu@prelife.az); nurlan dietoloq —
// adı dietoloqlarla uyğunlaşdırmaq üçün "nurlan.diets" istifadə olunur.
function emailOf(id, role) {
  if (role === 'dietoloq') return `${id}.diets@gmail.com`.replace('nurlan.diets', 'nurlan.diets')
  return `${id}.psix@gmail.com`
}

const hash = (s) => createHash('sha256').update(s).digest('hex')

const rows = [
  ...psy.map((p) => ({
    id: p.id,
    email: emailOf(p.id, 'psixoloq'),
    password: hash('1111'),
    name: p.name,
    role: 'psixoloq',
    title: p.role,
    photo: p.photo,
    price: p.price ?? 50,
    meetLink: `https://meet.google.com/prelife-${p.id}`,
  })),
  ...diet.map((d) => ({
    id: d.id,
    email: emailOf(d.id, 'dietoloq'),
    password: hash('1111'),
    name: d.name,
    role: 'dietoloq',
    title: d.role,
    photo: d.photo,
    price: d.price ?? 45,
    meetLink: `https://meet.google.com/prelife-${d.id}`,
  })),
]

for (const r of rows) {
  await db.specialist.upsert({
    where: { id: r.id },
    create: r,
    update: { email: r.email, password: r.password, name: r.name, role: r.role, title: r.title, photo: r.photo, price: r.price, meetLink: r.meetLink },
  })
  console.log(`  ${r.role === 'psixoloq' ? '🧠' : '🥗'} ${r.name} — ${r.email} / 1111 · ${r.meetLink}`)
}

// Baş admin — bütün mütəxəssislərin meet hesablarını və statistikasını görür
await db.specialist.upsert({
  where: { email: 'admin@prelife.az' },
  create: {
    id: 'bas-admin',
    email: 'admin@prelife.az',
    password: hash('1111'),
    name: 'Baş Admin',
    role: 'admin',
    title: 'Platforma administratoru',
    photo: '/images/psixoloqlar/aysu.jpg',
    price: 0,
    isAdmin: true,
  },
  update: { password: hash('1111'), name: 'Baş Admin', role: 'admin', isAdmin: true },
})
console.log('  👑 Baş Admin — admin@prelife.az / 1111')

await db.$disconnect()
console.log('seed bitdi')
