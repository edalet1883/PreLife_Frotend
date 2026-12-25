// PreLife — yeni seed: User əsaslı sistem.
//   • Baş admin (admin@prelife.az / Admin123!)
//   • 8 psixoloq — User (role: psychologist) + PsyProfile (verified: true)
//   • 1 demo müştəri (demo@prelife.az / Demo123!)
//   • Psixoloqlar üçün nümunə təqvim slotları (gələcək 7 gün, 10:00–19:00 arası)
// Parollar hamısı SHA-256 ilə hash olunur.
// İşə salma: node prisma/seed.mjs
import { createHash } from 'node:crypto'
import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()
const hash = (s) => createHash('sha256').update(s).digest('hex')

// data.ts-dəki 8 psixoloqun kart məlumatları (şəkil yolları ilə)
const PSY = [
  {
    id: 'aysu', name: 'Aysu Əliyeva', email: 'aysu.psix@gmail.com', photo: '/images/psixoloqlar/aysu.jpg',
    title: 'Kliniki psixoloq', tags: 'Anksiyete,Panik atalar,Stress', methods: 'KDT,Metəqliq şüur,Nəfəs terapiyası',
    about: 'Narahatlıq, panik atalar və xroniki stress üzrə qısa müddətli effektiv sxemlər qurur.', exp: '9 il təcrübə',
    price: 50, firstPrice: 40,
  },
  {
    id: 'resad', name: 'Rəşad Əhmədov', email: 'resad.psix@gmail.com', photo: '/images/psixoloqlar/resad.jpg',
    title: 'İdman psixoloqu', tags: 'Motivasiya,Yarışma,Məşq disiplini', methods: 'Məqsəd mexanikası,Vizualizasiya,Özünütənzimləmə',
    about: 'İdmançılarla işləyir: məqsəd qoyma, yarış öncəsi gərginlik və məşq rejiminin saxlanması.', exp: '11 il təcrübə',
    price: 55, firstPrice: 45,
  },
  {
    id: 'leyla', name: 'Ləyla Hüseynova', email: 'leyla.psix@gmail.com', photo: '/images/psixoloqlar/leyla.jpg',
    title: 'KDT terapevti', tags: 'Depressiya,Obsesiv fikirlər,Özünü tənqid', methods: 'KDT,Fikir jurnalı,Davranış eksperimentləri',
    about: 'Koqnitiv-davranış terapiyası ilə fikir vərdişlərini addım-addım yenidən qurur.', exp: '7 il təcrübə',
    price: 45, firstPrice: 38,
  },
  {
    id: 'tural', name: 'Tural Nağıyev', email: 'tural.psix@gmail.com', photo: '/images/psixoloqlar/tural.jpg',
    title: 'Ailə və münasibət terapevti', tags: 'Münasibətlər,Ailə,Ünsiyyət', methods: 'Emosional fokuslu terapiya,Sistemli yanaşma',
    about: 'Cütlük və ailə seanslarında ünsiyyət bloklarını açır, "sakit dialoq" sxemi qurur.', exp: '10 il təcrübə',
    price: 48, firstPrice: 42, therapyFormat: 'both',
  },
  {
    id: 'nermin', name: 'Nərmin Soltanova', email: 'nermin.psix@gmail.com', photo: '/images/psixoloqlar/nermin.jpg',
    title: 'Stress menecmenti mütəxəssisi', tags: 'Burnout,Yuxu,Stress', methods: 'Yuxu gigiyenası,Bərpa planı,Relaksasiya',
    about: 'Yandırılma sindromu və yuxu pozğunluqları: bərpa planı, sərhədlər, yuxu gigiyenası.', exp: '6 il təcrübə',
    price: 40, firstPrice: 35,
  },
  {
    id: 'elshad', name: 'Elşad Kərimli', email: 'elshad.psix@gmail.com', photo: '/images/psixoloqlar/elshad.jpg',
    title: 'NLP və motivasiya praktiki', tags: 'Motivasiya,Vərdişlər,Hədəflər', methods: 'NLP,Vərdiş dizaynı,Mentorluq',
    about: 'Vərdiş döngələrini və hədəf sxemlərini qurur — kiçik addımlarla böyük dəyişiklik.', exp: '8 il təcrübə',
    price: 42, firstPrice: 36,
  },
  {
    id: 'gunel', name: 'Günel Məmmədova', email: 'gunel.psix@gmail.com', photo: '/images/psixoloqlar/gunel.jpg',
    title: 'Uşaq və yeniyetmə psixoloqu', tags: 'Uşaq,Yeniyetmə,Dinləmə', methods: 'Oyun terapiyası,Emosional tənzimləmə',
    about: 'Uşaqlarda özgüvən, şagvigasiya və emosional tənzimləmə üzrə oyunla terapiya.', exp: '5 il təcrübə',
    price: 38, firstPrice: 32, ageGroups: 'uşaq,ergen',
  },
  {
    id: 'kamran', name: 'Kamran Yusifov', email: 'kamran.psix@gmail.com', photo: '/images/psixoloqlar/kamran.jpg',
    title: 'Travma terapiyası (EMDR)', tags: 'Travma,Qorxular,Bərpa', methods: 'EMDR,Təhlükəsizlik texnikaları',
    about: 'EMDR ilə travmatik xatirələrin emalı — təhlükəsiz, addım-addım bərpa prosesi.', exp: '12 il təcrübə',
    price: 60, firstPrice: 50,
  },
]

// Təqvim slotları: gələcək 7 gün üçün 10:00–19:00 hər saat (psixoloq bunlardan
// istədiyini "dolu" edə bilər; burada sadə nümunə olaraq hamısı "boş" açılır)
function nextDays(n) {
  const out = []
  const now = new Date()
  for (let i = 1; i <= n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
    const p = (x) => String(x).padStart(2, '0')
    out.push(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`)
  }
  return out
}

async function main() {
  console.log('seed başlayır...')

  // ---- DOLU SAAT QORUMASI: aktiv seanslara partial unique index ----
  // Eyni (psixoloq, gün, saat)-da YALNIZ BİR aktiv (pending/accepted) seans ola bilər.
  // Ləğv edilmiş (cancelled) və bitmiş (done) seanslar bu qorumanı pozmadığı üçün
  // eyni saatda ikinci ləğv artıq 500 xətası VERMİR (köhnə @@unique(..., status) bug-ı).
  try {
    await db.$executeRawUnsafe(
      'CREATE UNIQUE INDEX IF NOT EXISTS idx_session_active_slot ON "Session" ("psychologistId", date, time) WHERE status IN (\'pending\', \'accepted\')'
    )
    console.log('  ✓ idx_session_active_slot (partial unique) hazır')
  } catch (e) {
    console.log('  ! partial unique index yaradılmadı (mövcud dublikatlar?):', e.message)
  }

  // ---- DEMO PSİXOLOQ HESABI (idempotent — HƏR run-da təmin olunur) ----
  // Psixoloq panelini dərhal sınamaq üçün 1 hazır demo hesab.
  // Bu blok aşağıdakı userCount qorunasından ƏVVƏL icra olunduğu üçün
  // bazada artıq istifadəçilər olsa belə yaradılır/yenilənir.
  const demoPsy = await db.user.upsert({
    where: { email: 'demo.psixoloq@prelife.az' },
    create: {
      name: 'Demo Psixoloq', email: 'demo.psixoloq@prelife.az',
      passwordHash: hash('Psixolog123!'), role: 'psychologist', emailVerified: true,
    },
    update: { passwordHash: hash('Psixolog123!'), role: 'psychologist', emailVerified: true },
  })
  const demoProfile = await db.psyProfile.upsert({
    where: { userId: demoPsy.id },
    create: {
      userId: demoPsy.id,
      photo: '', // boş → kartda baş hərflər avatarı ("DP") göstərilir
      title: 'Kliniki psixoloq',
      about: 'DEMO hesab — Psixoloq panelini sınamaq üçün hazırlanıb. Profil mətnini, qiymətləri və təqvimi panelin "Profil" və "Təqvim" bölmələrindən istədiyiniz kimi dəyişə bilərsiniz.',
      education: 'Bakalavr + magistratura (psixologiya üzrə) — demo məlumat.',
      certificates: 'Peşəkar birlik üzvlüyü, davamı təlimlər — demo məlumat.',
      tags: 'Anksiyete,Stress,Motivasiya',
      methods: 'KDT,Relaksasiya,Nəfəs texnikaları',
      ageGroups: 'ergen,yetkin',
      therapyFormat: 'both',
      sessionFormat: 'both',
      address: 'Bakı şəh., mərkəz (dəqiq ünvan seans təsdiqində bildirilir)',
      languages: 'Azərbaycan dili,English',
      price: 45, firstPrice: 35, durationMin: 50,
      instagram: 'https://instagram.com/demo.psixologiya',
      verified: true, // demo hesab hazırda doğrulanmış gəlir — admin istəsə paneldən geri ala bilər
    },
    update: { verified: true }, // psixoloqun sonradan dəyişdiyi profil mətnləri QORUNUR
  })
  if (demoProfile) console.log('  🧪 Demo Psixoloq — demo.psixoloq@prelife.az / Psixolog123! (verified)')

  // ---- HƏR BÖLMƏNİN DEMO YETKİLİ HESABLARI (idempotent — HƏR run-da təmin olunur) ----
  // Hər sayt bölməsinin yetkilisi üçün ayrıca demo hesab. Bu rolları da yalnız
  // baş admin verir/geri alır; panelə girəndə "Vəzifələrim" + "Bildirişlər" görür.
  // (Psixoloq demo hesabı yuxarıdakı demo.psixoloq-dur — tam panel ilə.)
  const DEMO_STAFF = [
    { name: 'Demo Dietoloq', email: 'demo.dietoloq@prelife.az', password: 'Dietolog123!', role: 'dietoloq', icon: '🥗' },
    { name: 'Demo İdman Mütəxəssisi', email: 'demo.idman@prelife.az', password: 'Idman123!', role: 'trainer', icon: '🏋️' },
    { name: 'Demo Kitab Kuratoru', email: 'demo.kitab@prelife.az', password: 'Kitab123!', role: 'librarian', icon: '📚' },
  ]
  for (const s of DEMO_STAFF) {
    await db.user.upsert({
      where: { email: s.email },
      create: { name: s.name, email: s.email, passwordHash: hash(s.password), role: s.role, emailVerified: true },
      update: { passwordHash: hash(s.password), role: s.role, emailVerified: true },
    })
    console.log(`  ${s.icon} ${s.name} — ${s.email} / ${s.password}`)
  }

  // ---- TƏQVİM TOP-UP: gələcək 7 gün üçün boş slotlar ----
  // Hər build/deploy-da icra olunur; yalnız psixoloqun həmin gündə HEÇ BİR
  // slotu yoxdursa 10:00–19:00 boş slotlar yaradır (mövcud slotlara,
  // "dolu" işarələrinə və bronslara TOXMUR) — kataloq heç vaxt boş qalmır.
  const psyUsers = await db.user.findMany({ where: { role: 'psychologist' }, select: { id: true } })
  const next7 = nextDays(7)
  let topped = 0
  for (const u of psyUsers) {
    for (const date of next7) {
      const has = await db.calendarSlot.findFirst({ where: { userId: u.id, date }, select: { id: true } })
      if (!has) {
        for (let h = 10; h <= 19; h++) {
          await db.calendarSlot.create({ data: { userId: u.id, date, time: `${String(h).padStart(2, '0')}:00`, busy: false } })
        }
        topped++
      }
    }
  }
  if (topped) console.log(`  📅 ${topped} psixoloq-gün üçün boş saatlar əlavə olundu`)

  // İLKİN SEED artıq YAZILIBSA tamamlanmış sayılır — build/deploy-da təkrar
  // yazılmır. Bu, hər deploy-da psixoloqların təqvim/bron/seans məlumatlarını
  // qoruyur (ilkin seed YALNIZ marker olmayan boş/ilk bazaya yazılır).
  // Qeyd: demo hesablar və təqvim top-up yuxarıda hər run-da icra olunur.
  const seeded = await db.seedVersion.findUnique({ where: { id: 'main-seed' } })
  if (seeded) {
    console.log('  ilkin seed artıq yazılıb — istifadəçi məlumatları qorunur')
    await db.$disconnect()
    return
  }

  // Baş admin
  const admin = await db.user.upsert({
    where: { email: 'admin@prelife.az' },
    create: { name: 'Baş Admin', email: 'admin@prelife.az', passwordHash: hash('Admin123!'), role: 'admin', emailVerified: true },
    update: { passwordHash: hash('Admin123!'), role: 'admin', emailVerified: true },
  })
  console.log('  👑 Baş Admin — admin@prelife.az / Admin123!')

  // Psixoloqlar
  const days = nextDays(7)
  for (const p of PSY) {
    const user = await db.user.upsert({
      where: { email: p.email },
      create: { name: p.name, email: p.email, passwordHash: hash('Psixolog123!'), role: 'psychologist', emailVerified: true },
      update: { passwordHash: hash('Psixolog123!'), role: 'psychologist', emailVerified: true },
    })
    const profile = await db.psyProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        photo: p.photo,
        title: p.title,
        about: `${p.about} ${p.exp}.`,
        education: 'Bakalavr + magistratura (psixologiya üzrə), sertifikatlı terapiya təlimləri.',
        certificates: 'Peşəkar birlik üzvlüyü, davamı təlimlər.',
        tags: p.tags,
        methods: p.methods,
        ageGroups: p.ageGroups ?? 'ergen,yetkin',
        therapyFormat: p.therapyFormat ?? 'individual',
        sessionFormat: 'both',
        address: 'Bakı şəh., mərkəz (dəqiq ünvan seans təsdiqində bildirilir)',
        languages: 'Azərbaycan dili,English',
        price: p.price,
        firstPrice: p.firstPrice,
        durationMin: 50,
        instagram: `https://instagram.com/${p.id}.psixologiya`,
        verified: true, // seed psixoloqları hazırda doğrulanmış sayılır
      },
      update: {
        photo: p.photo, title: p.title, tags: p.tags, methods: p.methods,
        price: p.price, firstPrice: p.firstPrice, verified: true,
      },
    })

    // Təqvim: 7 gün × 10:00–19:00 boş slotlar
    // Təqvim: 7 gün × 10:00–19:00 boş slotlar.
    // İDEMPOTENT: yalnız BOŞ bazada yazılır — psixoloqun sonradan "dolu"
    // etdiyi slotlar və bronslar heç vaxt silinmir (deleteMany YOXDUR).
    const existingSlots = await db.calendarSlot.count({ where: { userId: user.id } })
    if (existingSlots === 0) {
      for (const date of days) {
        for (let h = 10; h <= 19; h++) {
          const time = `${String(h).padStart(2, '0')}:00`
          await db.calendarSlot.create({ data: { userId: user.id, date, time, busy: false } })
        }
      }
      console.log(`    📅 ${days.length} gün × 10 saat açıqlandı`)
    }
    console.log(`  🧠 ${p.name} — ${p.email} / Psixolog123! (verified)`)
  }

  // Demo müştəri
  await db.user.upsert({
    where: { email: 'demo@prelife.az' },
    create: { name: 'Demo Müştəri', email: 'demo@prelife.az', passwordHash: hash('Demo123!'), role: 'user', emailVerified: true },
    update: { passwordHash: hash('Demo123!'), emailVerified: true },
  })
  console.log('  👤 Demo Müştəri — demo@prelife.az / Demo123!')

  // İlkin seed bitdi — marker yaz (növbəti build-lərdə məlumatlar qorunur)
  await db.seedVersion.upsert({
    where: { id: 'main-seed' },
    create: { id: 'main-seed', version: 1 },
    update: { version: 1 },
  })

  await db.$disconnect()
  console.log('seed bitdi')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
