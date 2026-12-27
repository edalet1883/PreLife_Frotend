// PreLife — yeni seed: User əsaslı sistem.
//   • Baş admin (admin@prelife.az / Admin123!)
//   • 8 psixoloq — User (role: psychologist) + PsyProfile (verified: true)
//   • 6 dietoloq — User (role: dietoloq) + DietProfile (verified: true)
//     — psixoloq panelindəki HƏR ŞEY eyni; uzmanlıq sahələri ilə
//   • 1 demo müştəri (demo@prelife.az / Demo123!)
//   • Demo dietoloq: demo.dietoloq@prelife.az / Dietolog123! — tam panel,
//     demo anket + yemək planı + gözləyən görüş ilə
//   • Psixoloq və dietoloqlar üçün nümunə təqvim slotları (7 gün, 10:00–19:00)
// Parollar hamısı SHA-256 ilə hash olunur.
// İşə salma: node prisma/seed.mjs
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { PrismaClient } from '@prisma/client'

// DATABASE_URL yalnız ARXASINDA REAL FAYL OLDUĞUNDA qəbul olunur.
// Render-də render.yaml yalnız Blueprint xidmətlərində oxunur — manual
// xidmətdə env verilməyəndə seed burada çökürdü (PrismaClientInitializationError).
// Buna görə db.ts-dəki resolveDbUrl məntiqi burada da tətbiq olunur:
// env yoxdursa/ölüdürsə namizəd yollar sırayla yoxlanılır
// (standalone maketi, repo kökü, Render repo kökü).
function resolveDbUrl() {
  const env = process.env.DATABASE_URL
  if (env) {
    const m = /^file:(.+)$/.exec(env)
    if (m) {
      const p = decodeURIComponent(m[1])
      if (path.isAbsolute(p)) {
        try {
          if (fs.existsSync(p) && fs.statSync(p).isFile()) return env
        } catch { /* yoxlama alınmadı — namizədlərə keç */ }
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
    } catch { /* növbəti namizəd */ }
  }
  return 'file:' + path.join(process.cwd(), 'db', 'custom.db')
}

const db = new PrismaClient({ datasourceUrl: resolveDbUrl() })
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
  // baş admin verir/geri alır. (Psixoloq demo hesabı yuxarıdadır — tam panel ilə.)
  const DEMO_STAFF = [
    { name: 'Demo Dietoloq', email: 'demo.dietoloq@prelife.az', password: 'Dietolog123!', role: 'dietoloq', icon: '🥗' },
    { name: 'Demo Salon Sahibi', email: 'demo.idman@prelife.az', password: 'Idman123!', role: 'salon', icon: '🏋️' },
    { name: 'Demo Satıcı', email: 'demo.satici@prelife.az', password: 'Satici123!', role: 'satici', icon: '🛒' },
    { name: 'Demo Yarım Admin', email: 'demo.kitab@prelife.az', password: 'Kitab123!', role: 'librarian', icon: '📚' },
    { name: 'Demo Məkan Sahibi', email: 'demo.mekan@prelife.az', password: 'Mekan123!', role: 'mekan', icon: '📖' },
  ]
  for (const s of DEMO_STAFF) {
    await db.user.upsert({
      where: { email: s.email },
      create: { name: s.name, email: s.email, passwordHash: hash(s.password), role: s.role, emailVerified: true },
      update: { passwordHash: hash(s.password), role: s.role, emailVerified: true },
    })
    console.log(`  ${s.icon} ${s.name} — ${s.email} / ${s.password}`)
  }

  // Köhnə "İdman mütəxəssisi" (trainer) demo hesabı artıq salon sahibidir —
  // yeni spesifikasiyaya görə antrenorların ayrı girişi YOXDUR (yuxarıda dəyişdirildi).

  // ---- DİETOLOQ SİSTEMİ (hər run-da idempotent) ----
  // 6 seed dietoloqu (data.ts-dəki kartlara uyğun) + demo.dietoloq profili.
  // Psixoloq panelindəki hər şey eynidir; yaş qrubu/terapi üsulları YERİNƏ
  // uzmanlıq: kilo-verme, kilo-alma, sporcu, usaq.
  const DIET = [
    {
      id: 'nurlan', name: 'Nurlan Həsənli', email: 'nurlan.diet@gmail.com', photo: '/images/dietoloqlar/nurlan.jpg',
      title: 'Arıqlama üzrə dietoloq', expertise: 'kilo-verme',
      about: 'Kaloriya defisitini ac qalmadan qurur — sevdiyin yeməklərlə davamlı arıqlama sxemi hazırlayır. 9 il təcrübə.',
      price: 45, firstPrice: 38,
    },
    {
      id: 'konul', name: 'Könül Məmmədova', email: 'konul.diet@gmail.com', photo: '/images/dietoloqlar/konul.jpg',
      title: 'Klinik dietoloq', expertise: 'kilo-verme,usaq',
      about: 'Tibbi göstəricilərə (şəkər, xolesterin, dəmir) əsaslanan fərdi qidalanma sxemləri qurur. 12 il təcrübə.',
      price: 55, firstPrice: 45,
    },
    {
      id: 'sabina', name: 'Səbinə Rəhimova', email: 'sabina.diet@gmail.com', photo: '/images/dietoloqlar/sabina.jpg',
      title: 'İdman qidalanması mütəxəssisi', expertise: 'sporcu,kilo-alma',
      about: 'Məşq rejiminə uyğun zülal-karbonhidrat balansı: məşq öncəsi/sonrası yeməklər və bərpa pəncərəsi. 7 il təcrübə.',
      price: 50, firstPrice: 42,
    },
    {
      id: 'emin', name: 'Emin Quliyev', email: 'emin.diet@gmail.com', photo: '/images/dietoloqlar/emin.jpg',
      title: 'Kütlə və güc qidalanması', expertise: 'kilo-alma,sporcu',
      about: 'Çəki artırma mərhələsində “təmiz kaloriya” qurur — yağ nisbəti artmadan kütlə toplama. 8 il təcrübə.',
      price: 48, firstPrice: 40,
    },
    {
      id: 'ayten', name: 'Aytən Əsgərova', email: 'ayten.diet@gmail.com', photo: '/images/dietoloqlar/ayten.jpg',
      title: 'Bədən təhlili üzrə dietoloq', expertise: 'kilo-verme,sporcu',
      about: 'Lentə və kaliper ilə yağ-kas nisbətini ölçür, rəqəmləri aydın dillə şərh edir — növbəti addımı birlikdə seçirsiniz. 6 il təcrübə.',
      price: 42, firstPrice: 35,
    },
    {
      id: 'revan', name: 'Rəvan Cabbarlı', email: 'revan.diet@gmail.com', photo: '/images/dietoloqlar/revan.jpg',
      title: 'Sağlam qidalanma vərdişləri mütəxəssisi', expertise: 'usaq,kilo-verme',
      about: 'Mürəkkəb diet yox — sadə, ailəvi yeməklərlə vərdiş dəyişikliyi: kiçik addım, böyük nəticə. 5 il təcrübə.',
      price: 38, firstPrice: 32,
    },
  ]

  for (const d of DIET) {
    const user = await db.user.upsert({
      where: { email: d.email },
      create: { name: d.name, email: d.email, passwordHash: hash('Dietolog123!'), role: 'dietoloq', emailVerified: true },
      update: { passwordHash: hash('Dietolog123!'), role: 'dietoloq', emailVerified: true },
    })
    const profile = await db.dietProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        photo: d.photo,
        title: d.title,
        about: d.about,
        education: 'Bakalavr + magistratura (qidalanma üzrə), sertifikatlı təlimlər.',
        certificates: 'Peşəkar birlik üzvlüyü, davamı təlimlər.',
        expertise: d.expertise,
        sessionFormat: 'both',
        address: 'Bakı şəh., mərkəz (dəqiq ünvan görüş təsdiqində bildirilir)',
        languages: 'Azərbaycan dili,English',
        price: d.price,
        firstPrice: d.firstPrice,
        durationMin: 50,
        instagram: `https://instagram.com/${d.id}.dietoloq`,
        verified: true, // seed dietoloqları hazırda doğrulanmış sayılır
      },
      update: {
        photo: d.photo, title: d.title, expertise: d.expertise,
        price: d.price, firstPrice: d.firstPrice, verified: true,
      },
    })

    // Təqvim: 7 gün × 10:00–19:00 boş slotlar (yalnız boş bazada — idempotent)
    const existingSlots = await db.calendarSlot.count({ where: { userId: user.id } })
    if (existingSlots === 0) {
      for (const date of nextDays(7)) {
        for (let h = 10; h <= 19; h++) {
          await db.calendarSlot.create({ data: { userId: user.id, date, time: `${String(h).padStart(2, '0')}:00`, busy: false } })
        }
      }
    }
    console.log(`  🥗 ${d.name} — ${d.email} / Dietolog123! (verified)· ${profile.expertise}`)
  }

  // Demo dietoloq — tam panel üçün dolğun profil
  const demoDiet = await db.user.findUnique({ where: { email: 'demo.dietoloq@prelife.az' } })
  if (demoDiet) {
    const dp = await db.dietProfile.upsert({
      where: { userId: demoDiet.id },
      create: {
        userId: demoDiet.id,
        photo: '',
        title: 'Kliniki dietoloq',
        about: 'DEMO hesab — Dietoloq panelini sınamaq üçün hazırlanıb. Uzmanlığı, qiymətləri və təqvimi panelin “Profil” və “Təqvim” bölmələrindən dəyişə bilərsiniz.',
        education: 'Bakalavr + magistratura (qidalanma üzrə) — demo məlumat.',
        certificates: 'Peşəkar birlik üzvlüyü, davamı təlimlər — demo məlumat.',
        expertise: 'kilo-verme,kilo-alma,sporcu,usaq',
        sessionFormat: 'both',
        address: 'Bakı şəh., mərkəz (dəqiq ünvan görüş təsdiqində bildirilir)',
        languages: 'Azərbaycan dili,English',
        price: 40, firstPrice: 32, durationMin: 50,
        instagram: 'https://instagram.com/demo.dietoloq',
        verified: true,
      },
      update: { verified: true }, // dietoloqun sonradan dəyişdiyi profil mətnləri QORUNUR
    })
    if (dp) console.log('  🧪 Demo Dietoloq profili hazır — uzmanlıq: kilo-verme,kilo-alma,sporcu,usaq')

    // Demo təqvim: boş bazada 7 gün açılır
    const demoDietSlots = await db.calendarSlot.count({ where: { userId: demoDiet.id } })
    if (demoDietSlots === 0) {
      for (const date of nextDays(7)) {
        for (let h = 10; h <= 19; h++) {
          await db.calendarSlot.create({ data: { userId: demoDiet.id, date, time: `${String(h).padStart(2, '0')}:00`, busy: false } })
        }
      }
      console.log('  📅 Demo Dietoloq: 7 gün boş saatlar açıldı')
    }

    // ---- DEMO MƏZMUN: gözləyən görüş + anket + yemək planı (idempotent) ----
    // Yalnız demo müştəri ilə demo dietoloq arasında HEÇ diet görüşü yoxdursa yaradılır.
    // (Demo müştəri burada upsert olunur ki, İLK build-də də demo məzmun hazır olsun.)
    const demoClient = await db.user.upsert({
      where: { email: 'demo@prelife.az' },
      // gender: oxu dairələrinin qaydaları üçün profildə seçilir (demo başlanğıcı)
      create: { name: 'Demo Müştəri', email: 'demo@prelife.az', passwordHash: hash('Demo123!'), role: 'user', emailVerified: true, gender: 'kisi' },
      update: {}, // parol/rol/cinsiyyət yenilənmir — yalnız mövcudluğu təmin olunur
    })
    if (demoClient) {
      const hasDietSession = await db.session.findFirst({
        where: { kind: 'diet', psychologistId: demoDiet.id, clientId: demoClient.id },
        select: { id: true },
      })
      if (!hasDietSession) {
        const d1 = nextDays(1)[0]
        await db.session.create({
          data: {
            kind: 'diet', psychologistId: demoDiet.id, clientId: demoClient.id,
            date: d1, time: '11:00', topic: 'İlk görüş', format: 'online',
            price: dp?.firstPrice ?? 32, status: 'pending',
            note: 'İlk görüş — anketi doldurdum, plan üçün gözləyirəm.',
          },
        })
        await db.notification.create({
          data: {
            userId: demoDiet.id,
            title: 'Yeni görüş tələbi',
            body: `Demo Müştəri — ${d1} 11:00 · İlk görüş · ${dp?.firstPrice ?? 32} ₼ · online`,
          },
        }).catch(() => {})
        console.log('  🧪 Demo görüş yaradıldı: Demo Müştəri → Demo Dietoloq (gözləyir)')
      }

      // Demo anket — yalnız mövcud deyilsə yaradılır (istifadəçi redaktələri qorunur)
      await db.dietSurvey.upsert({
        where: { clientId: demoClient.id },
        create: {
          clientId: demoClient.id,
          heightCm: 175, weightKg: 76, age: 30, goal: 'kilo-verme',
          allergies: 'Laktoza', diseases: '',
        },
        update: {},
      })

      // Demo yemək planı — bu gün üçün yoxdursa yaradılır (dietoloq redaktələri qorunur)
      const nowD = new Date()
      const p2 = (x) => String(x).padStart(2, '0')
      const today = `${nowD.getFullYear()}-${p2(nowD.getMonth() + 1)}-${p2(nowD.getDate())}`
      const meals = JSON.stringify([
        { meal: 'Səhər yeməyi', text: 'Yulaf ləpəsi, süd (laktozsuz), banan, 2 yumurta', kcal: 520 },
        { meal: 'Səhər arasında', text: 'Yunan qatıq + ceviz', kcal: 180 },
        { meal: 'Nahar', text: 'Qəbul toyuğu (180 q), qarabaşaq (150 q), tərəvəz salatı', kcal: 620 },
        { meal: 'Nahar arasında', text: 'Alma + 20 q badam', kcal: 160 },
        { meal: 'Şam yeməyi', text: 'Balıq (200 q), bişmiş tərəvək, kinoa (100 q)', kcal: 480 },
      ])
      const hasPlanToday = await db.dietMealPlan.findUnique({ where: { clientId_date: { clientId: demoClient.id, date: today } } })
      if (!hasPlanToday) {
        await db.dietMealPlan.create({
          data: {
            dietitianId: demoDiet.id, clientId: demoClient.id, date: today,
            meals,
            note: 'Su: gündə 2L. Şəkərli içkiləri əvəz et. Alerji: laktoza — süd products laktozsuz.',
          },
        })
        console.log('  🥗 Demo yemək planı yaradıldı (bu gün, 5 öyün)')
      }
    }
  }

  // ================= 4–8 BÖLMƏLƏRİN DEMO MEZMUNU (idempotent) =================
  // Hər element YALNIZ mövcud deyilsə yaradılır — istifadəçi redaktələri qorunur.
  console.log('  --- Bölmə 4–8 demo məzmunu ---')

  // Kiçik nümunə PDF generatoru (ASCII mətn — Helvetica/WinAnsi təhlükəsiz)
  function makePdf(title) {
    const esc = String(title).replace(/[^A-Za-z0-9 ,.\-()]/g, '').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
    const stream = `BT /F1 22 Tf 60 760 Td (${esc}) Tj ET\nBT /F1 12 Tf 60 730 Td (PreLife Kitabxana - numune PDF. Kitabin tam versiyasi yuklenecek.) Tj ET`
    const objs = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    ]
    let out = '%PDF-1.4\n'
    const offsets = []
    objs.forEach((o, i) => { offsets.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n` })
    const xref = out.length
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
    offsets.forEach((o) => { out += `${String(o).padStart(10, '0')} 00000 n \n` })
    out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
    return 'data:application/pdf;base64,' + Buffer.from(out, 'latin1').toString('base64')
  }

  const salonOwner = await db.user.findUnique({ where: { email: 'demo.idman@prelife.az' } })
  const saticiUser = await db.user.findUnique({ where: { email: 'demo.satici@prelife.az' } })
  const mekanOwner = await db.user.findUnique({ where: { email: 'demo.mekan@prelife.az' } } )
  const librarianUser = await db.user.findUnique({ where: { email: 'demo.kitab@prelife.az' } })

  // Demo müştəri — cinsiyyəti seçilib (oxu dairələrinin gender qaydası üçün)
  const demoClient2 = await db.user.upsert({
    where: { email: 'demo@prelife.az' },
    create: { name: 'Demo Müştəri', email: 'demo@prelife.az', passwordHash: hash('Demo123!'), role: 'user', emailVerified: true, gender: 'kisi' },
    update: {}, // parol/rol/cinsiyyət yenilənmir — yalnız mövcudluq
  })

  // İki demo oxucu (adi istifadəçi) — klub təsisçisi/iştirakçı rolları üçün
  const ayla = await db.user.upsert({
    where: { email: 'ayla.oxucu@gmail.com' },
    create: { name: 'Ayla Səfərova', email: 'ayla.oxucu@gmail.com', passwordHash: hash('Oxucu123!'), role: 'user', emailVerified: true, gender: 'qadin' },
    update: {},
  })
  const elvin = await db.user.upsert({
    where: { email: 'elvin.oxucu@gmail.com' },
    create: { name: 'Elvin Əlizadə', email: 'elvin.oxucu@gmail.com', passwordHash: hash('Oxucu123!'), role: 'user', emailVerified: true, gender: 'kisi' },
    update: {},
  })

  // ---------- 8. OXU MƏKANLARI (demo.mekan) ----------
  if (mekanOwner) {
    let p1 = await db.readingPlace.findFirst({ where: { ownerId: mekanOwner.id, name: 'Səhifə Kitab Kafesi' } })
    if (!p1) {
      p1 = await db.readingPlace.create({ data: {
        ownerId: mekanOwner.id, name: 'Səhifə Kitab Kafesi',
        address: 'Nəriman Nərimanov küç. 15', city: 'Bakı', district: 'Nəsimi',
        workingHours: 'B.e.–Şən: 09:00–22:00, Baz: 10:00–20:00',
        photos: JSON.stringify(['/images/venue-1.jpg', '/images/venue-2.jpg']),
        mapUrl: 'https://maps.google.com/?q=Bak%C4%B1+kitab+kafe',
        amenities: JSON.stringify(['sessiz-alan', 'wifi', 'priz', 'cay-kahve']),
        entryType: 'pulsuz', entryPrice: 0, phone: '+994 50 111 22 33',
        social: 'https://instagram.com/sehife.kitab',
        status: 'approved',
      } })
      console.log('  📖 Məkan (approved): Səhifə Kitab Kafesi')
    }
    const p2exists = await db.readingPlace.findFirst({ where: { ownerId: mekanOwner.id, name: 'Kitab Künçəsi' } })
    if (!p2exists) {
      await db.readingPlace.create({ data: {
        ownerId: mekanOwner.id, name: 'Kitab Künçəsi',
        address: 'Əhməd Rəcəbli küç. 42', city: 'Bakı', district: 'Yasamal',
        workingHours: 'B.e.–Cüm: 10:00–21:00',
        photos: JSON.stringify(['/images/venue-3.jpg']),
        mapUrl: 'https://maps.google.com/?q=Yasamal+oxu+mekani',
        amenities: JSON.stringify(['wifi', 'priz']),
        entryType: 'pultli', entryPrice: 5, phone: '+994 55 444 55 66',
        social: 'https://instagram.com/kitab.kuncesi',
        status: 'pending', // baş admin onayını gözləyir — admin panelində görünür
      } })
      console.log('  📖 Məkan (pending): Kitab Künçəsi — admin onayında')
    }
  }

  // ---------- 4. SPOR SALONU (demo.idman — salon sahibi) ----------
  if (salonOwner) {
    let s1 = await db.gymSalon.findFirst({ where: { ownerId: salonOwner.id, name: 'Titan Gym Bakı' } })
    if (!s1) {
      s1 = await db.gymSalon.create({ data: {
        ownerId: salonOwner.id, name: 'Titan Gym Bakı',
        address: 'Bakı şəh., Nərimanov r-nu, Əhməd Rəcəbli küç. 28', city: 'Bakı',
        workingHours: 'B.e.–Şən: 07:00–23:00, Baz: 09:00–20:00',
        photos: JSON.stringify(['/images/gym-1.jpg', '/images/gym-2.jpg']),
        priceDaily: 15, priceMonthly: 80, priceYearly: 700,
        documentUrl: makePdf('Titan Gym Bakı - isletme senedi (numune)'),
        status: 'approved',
      } })
      for (const [name, qty] of [['Treadmill (qaçış yolu)', 4], ['Halter dəsti', 6], ['Skamya', 3], ['Kettlebell', 8], ['Kabel maşını', 2]]) {
        await db.salonEquipment.create({ data: { salonId: s1.id, name, qty } })
      }
      await db.salonTrainer.create({ data: {
        salonId: s1.id, name: 'Rəcəb Quliyev', specialty: 'Fitnes və güc',
        info: '7 il təcrübə — kütlə və zəiflik proqramları', photo: '',
        certificateUrl: makePdf('Receb Quliyev - fitnes sertifikati (numune)'), approved: true,
      } })
      await db.salonTrainer.create({ data: {
        salonId: s1.id, name: 'Aysel Məmmədova', specialty: 'Yoga və genişlənmə',
        info: '5 il təcrübə — həftə 3 qrup dərsi', photo: '',
        certificateUrl: makePdf('Aysel Memmedova - yoga sertifikati (numune)'), approved: false, // sahib onayını gözləyir
      } })
      console.log('  🏋️ Salon (approved): Titan Gym Bakı — 5 ekipman, 2 antrenor (1 onaylı)')
    }
    const s2exists = await db.gymSalon.findFirst({ where: { ownerId: salonOwner.id, name: 'Nərimanov Fitness Club' } })
    if (!s2exists) {
      await db.gymSalon.create({ data: {
        ownerId: salonOwner.id, name: 'Nərimanov Fitness Club',
        address: 'Bakı şəh., Nərimanov m., Süleyman Rəhimov küç. 8', city: 'Bakı',
        workingHours: 'B.e.–Baz: 08:00–22:00',
        photos: JSON.stringify(['/images/gym-3.jpg']),
        priceDaily: 12, priceMonthly: 65, priceYearly: 550,
        documentUrl: makePdf('Nerimanov Fitness - isletme senedi (numune)'),
        status: 'pending', // baş admin onayını gözləyir
      } })
      console.log('  🏋️ Salon (pending): Nərimanov Fitness Club — admin onayında')
    }
  }

  // ---------- 5. ÜRÜN SATIŞI (demo.satici + salon sahibi) ----------
  const PRODUCTS = [
    { seller: saticiUser, name: 'Whey Zülaf 1 kq', desc: '24q zülal/xidmət — çörək və vanil ətirli', photo: '/images/sup-whey.jpg', price: 45, stock: 12 },
    { seller: saticiUser, name: 'Kreatin Monohidrat 300q', desc: 'Güc və kütlə üçün — 60 xidmət', photo: '/images/sup-creatine.jpg', price: 28, stock: 8 },
    { seller: saticiUser, name: 'İdman Şüşəsi 750 ml', desc: 'BPA-free, iki qapaqlı', photo: '/images/acc-bottle.jpg', price: 12, stock: 30 },
    { seller: saticiUser, name: 'Yoga Matı 6mm', desc: 'Qeyri-sürüşkən, daşıma qurşağı ilə', photo: '/images/eq-mat.jpg', price: 18, stock: 15 },
    { seller: salonOwner, name: 'İdman Əlcəyi', desc: 'Barbell üçün dəri əlcək — Titan Gym məhsulu', photo: '/images/acc-gloves.jpg', price: 9, stock: 20 },
    { seller: salonOwner, name: 'Dəri Kəmər', desc: 'Ağır çəki üçün bədən kəməri', photo: '/images/acc-belt.jpg', price: 22, stock: 10 },
  ]
  const productIds = {}
  for (const p of PRODUCTS) {
    if (!p.seller) continue
    let row = await db.product.findFirst({ where: { sellerId: p.seller.id, name: p.name } })
    if (!row) {
      row = await db.product.create({ data: { sellerId: p.seller.id, name: p.name, description: p.desc, photo: p.photo, price: p.price, stock: p.stock } })
      console.log(`  🛒 Məhsul: ${p.name} — ${p.price} ₼ (${p.stock} ədəd)`)
    }
    productIds[p.name] = row.id
  }

  // Demo sifarişlər — yalnız alıcının HEÇ bir sifarişi yoxdursa yaradılır
  if (demoClient2 && Object.keys(productIds).length) {
    const hasOrders = await db.shopOrder.count({ where: { buyerId: demoClient2.id } })
    if (hasOrders === 0) {
      const ORDER_ROWS = [
        { p: 'Whey Zülaf 1 kq', qty: 1, status: 'catdirildi', paid: true },
        { p: 'Kreatin Monohidrat 300q', qty: 2, status: 'gonderildi', paid: true },
        { p: 'İdman Şüşəsi 750 ml', qty: 1, status: 'qebul', paid: true },
        { p: 'Yoga Matı 6mm', qty: 1, status: 'yeni', paid: true },
        { p: 'Dəri Kəmər', qty: 1, status: 'legv', paid: false, cancelledBy: 'buyer' },
        { p: 'İdman Əlcəyi', qty: 2, status: 'yeni', paid: false }, // ödənilməmiş — satıcıya GETMİR
      ]
      for (const o of ORDER_ROWS) {
        const pid = productIds[o.p]
        if (!pid) continue
        const prod = await db.product.findUnique({ where: { id: pid } })
        const total = Math.round(prod.price * o.qty * 100) / 100
        await db.shopOrder.create({ data: {
          productId: pid, sellerId: prod.sellerId, buyerId: demoClient2.id,
          qty: o.qty, address: 'Bakı şəh., Nəsimi r-nu, Xaqani küç. 12, m. 45', phone: '+994 50 123 45 67',
          total, commission: Math.round(total * 5) / 100,
          status: o.status, paid: o.paid, cancelledBy: o.cancelledBy ?? null,
          cancelNote: o.status === 'legv' ? 'Alıcı tərəfindən ləğv edildi — ödəniş geri qaytarıldı' : '',
          paymentRef: o.paid ? 'DEMO-SEED' : '',
        } })
      }
      console.log('  🛒 6 demo sifariş yaradıldı (ödənilmiş/ləğv/ödənilməmiş statuslarla)')
    }
  }

  // ---------- 6. KÜTÜPHANE (baş admin + yarım admin) ----------
  const BOOKS = [
    { t: 'Atomic Illər', a: 'James Clear', c: '/images/book-atomic.jpg', d: 'Kiçik vərdişlərin böyük nəticələri.', s: 'Gündəlik 1% yaxşılaşma ilə ağılabatan nəticələr. Vərdiş döngələri, identiklik və mühit dizaynı — dəyişikliyi davamlı edən sistem.', sh: true },
    { t: 'Dərin İş', a: 'Cal Newport', c: '/images/book-deep.jpg', d: 'Diqqət dağınıqlığı dövründə konsentrasiya sənəti.', s: 'Dərin fokus saatları quraraq peşəkar dəyər yaradın; bildirişləri və multitaskinqi necə aradan qaldırmaq olar.', sh: true },
    { t: 'Düşün, Sürətli və Yavaş', a: 'Daniel Kahneman', c: '/images/book-thinking.jpg', d: 'İki düşüncə sistemi haqqında.', s: 'Sistem 1 (sürətli, intuitiv) və Sistem 2 (yavaş, məntiqi) — qərarlarımızda harada səhv edirik və bunu necə düzəldirik.', sh: true },
    { t: 'Blink: Anlıq Qərarlar', a: 'Malcolm Gladwell', c: '/images/book-bls.jpg', d: 'İlk iki saniyədə düşüncənin gücü.', s: 'İntuisiya nə vaxt işləyir, nə vaxt aldadır — ekspert qərarlarının arxasındaki elmodlaşdırılmış müşahidə.', sh: true },
    { t: 'Məni Ağrıda Bilməzsən', a: 'David Goggins', c: '/images/book-goggins.jpg', d: 'Zehnin sərhədlərindən kənara çıxmaq.', s: 'Orta hesabla istifadə etdiyimiz zehin gücünün %40-ı. Diskomforta alışmaq və "zehin qalereyasını" qırmaq.', sh: true },
    { t: 'Niyə Yatırsınız', a: 'Matthew Walker', c: '/images/book-sleep.jpg', d: 'Yuxunun elmı — hər gecə harada itirdiyimizi göstərən kitab.', s: 'Yuxu yaddaş, immunitet və öyrənməni necə qurur. 21-ci əsrin ən çox məhəl qoyulmayan sağlamlıq sütunu.', sh: false }, // "Paylaşım izni" gözləyir
  ]
  for (const b of BOOKS) {
    const exists = await db.book.findFirst({ where: { title: b.t } })
    if (!exists) {
      const creator = librarianUser ?? (await db.user.findUnique({ where: { email: 'admin@prelife.az' } }))
      await db.book.create({ data: {
        title: b.t, author: b.a, cover: b.c, description: b.d, summary: b.s,
        pdfData: makePdf(b.t.replace(/[^A-Za-z0-9 ,.\-()]/g, '')),
        sharePermission: b.sh, createdBy: creator?.id ?? 'seed',
      } })
    }
  }
  console.log(`  📚 ${BOOKS.length} kitab (${BOOKS.filter((b) => b.sh).length} onaylı, 1 "paylaşım izni" gözləyir)`)

  // ---------- 7. OXU KULUBLARI ----------
  const approvedPlace = await db.readingPlace.findFirst({ where: { name: 'Səhifə Kitab Kafesi' } })
  const d5 = nextDays(5)[0]
  const d7 = nextDays(7)[0]
  const d10 = nextDays(10)[0]

  // Kulub 1 — demo müştəri təsisçi, ONAYLI, hamı üçün, oxu məkanı ilə əlaqəli
  let c1 = await db.readingClub.findFirst({ where: { founderId: demoClient2.id, title: 'Səbir və Hikmət' } })
  if (!c1 && demoClient2) {
    c1 = await db.readingClub.create({ data: {
      founderId: demoClient2.id, title: 'Səbir və Hikmət',
      topic: 'Şəxsi inkişaf', genre: 'Psixologiya',
      recommendedFor: 'Vərdiş qurmaq istəyən hər kəs', bookTitle: 'Atomic Illər',
      date: d7, time: '18:00', isOnline: false, onlineLink: '',
      placeText: 'Səhifə Kitab Kafesi (Nəsimi)', placeId: approvedPlace?.id ?? null,
      quota: 10, genderPolicy: 'herkes', status: 'approved',
    } })
    await db.clubRequest.create({ data: { clubId: c1.id, userId: demoClient2.id, status: 'approved' } })
    if (ayla) await db.clubRequest.create({ data: { clubId: c1.id, userId: ayla.id, status: 'approved' } })
    if (elvin) await db.clubRequest.create({ data: { clubId: c1.id, userId: elvin.id, status: 'pending' } }) // təsisçi qəbul etsin deyə gözləyir
    console.log('  📗 Kulub (approved): Səbir və Hikmət — demo müştəri təsisçi')
  }

  // Kulub 2 — ayla təsisçi, ONAYLI, YALNIZ QIZLAR (gender qaydası demo)
  let c2 = await db.readingClub.findFirst({ where: { founderId: ayla?.id, title: 'Qadın Qüvvəsi' } })
  if (!c2 && ayla) {
    c2 = await db.readingClub.create({ data: {
      founderId: ayla.id, title: 'Qadın Qüvvəsi',
      topic: 'Motivasiya', genre: 'Xatirə',
      recommendedFor: 'Qadınlar', bookTitle: 'Məni Ağrıda Bilməzsən',
      date: d5, time: '17:00', isOnline: true, onlineLink: 'https://meet.google.com/demo-qadin-quvvesi',
      placeText: '', placeId: null,
      quota: 6, genderPolicy: 'qizlar', status: 'approved',
    } })
    await db.clubRequest.create({ data: { clubId: c2.id, userId: ayla.id, status: 'approved' } })
    console.log('  📗 Kulub (approved, yalnız qızlar): Qadın Qüvvəsi — Ayla təsisçi')
  }

  // Kulub 3 — elvin təsisçi, PENDING (admin/yarım admin onaylasın deyə gözləyir)
  const c3exists = await db.readingClub.findFirst({ where: { founderId: elvin?.id, title: 'Gənc Liderlər Dairəsi' } })
  if (!c3exists && elvin) {
    const c3 = await db.readingClub.create({ data: {
      founderId: elvin.id, title: 'Gənc Liderlər Dairəsi',
      topic: 'Liderlik', genre: 'Biznes',
      recommendedFor: 'Karyeraya yeni başlayanlar', bookTitle: 'Dərin İş',
      date: d10, time: '19:00', isOnline: false, onlineLink: '',
      placeText: 'Mərkəzi Şəhər Kitabxanası (İçərişəhər)', placeId: null,
      quota: 12, genderPolicy: 'oglular', status: 'pending',
    } })
    await db.clubRequest.create({ data: { clubId: c3.id, userId: elvin.id, status: 'approved' } })
    console.log('  📗 Kulub (pending): Gənc Liderlər Dairəsi — onay gözləyir')
  }
  // ================= 4–8 BÖLMƏ DEMO MEZMUNU SONU =================

  // ---- TƏQVİM TOP-UP: gələcək 7 gün üçün boş slotlar ----
  // Hər build/deploy-da icra olunur; yalnız mütəxəssisin (psixoloq + dietoloq)
  // həmin gündə HEÇ BİR slotu yoxdursa 10:00–19:00 boş slotlar yaradır
  // (mövcud slotlara, “dolu” işarələrinə və bronslara TOXMUR).
  const staffUsers = await db.user.findMany({ where: { role: { in: ['psychologist', 'dietoloq'] } }, select: { id: true } })
  const next7 = nextDays(7)
  let topped = 0
  for (const u of staffUsers) {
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
  if (topped) console.log(`  📅 ${topped} mütəxəssis-gün üçün boş saatlar əlavə olundu`)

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
