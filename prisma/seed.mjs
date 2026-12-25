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
      create: { name: 'Demo Müştəri', email: 'demo@prelife.az', passwordHash: hash('Demo123!'), role: 'user', emailVerified: true },
      update: {}, // parol/rol yenilənmir — yalnız mövcudluğu təmin olunur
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
