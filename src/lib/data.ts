// ============================================================
// PreLife — klon məzmunu (hədəf saytdan toplanmış tam data)
// ============================================================

// ---------- İstifadəçi (demo) ----------
export const DEMO_USER = {
  name: 'Nigar',
  role: 'Premium üzv',
  email: 'nigar@saglam.az',
  initial: 'N',
}

// ---------- İdman: Həftəlik plan ----------

export interface Exercise {
  name: string
  group: string // əzələ qrupu etiketi
  video: string // /videos/xx.mp4
  rest: number // saniyə
  weight: string // "60 kq" | "Bədən çəkisi" | "—"
  sets: number
  reps: string // "10 təkrar" | "45 san" | "10 dəq"
  tip: string
}

export interface WorkoutDay {
  day: string // B.e.
  full: string // Bazar ertəsi
  label: string // Döş & Triseps
  sub: string // Üst bədən gücü
  banner: string // BUGÜNKÜ PLAN | BƏRPA GÜNÜ
  groups: { group: string; items: { name: string; sr: string }[] }[]
  exercises: Exercise[]
  note: string // aşağıdakı məsləhət
  info: string // banner mətn
}

export const WEEK_PLAN: WorkoutDay[] = [
  {
    day: 'B.e.',
    full: 'Bazar ertəsi',
    label: 'Döş & Triseps',
    sub: 'Üst bədən gücü',
    banner: 'BUGÜNKÜ PLAN',
    groups: [
      {
        group: 'Döş',
        items: [
          { name: 'Ştanqa ilə Bench Press', sr: '3×10 təkrar' },
          { name: 'Maili Xətavor Press', sr: '3×12 təkrar' },
          { name: 'Kabel Fly', sr: '3×12 təkrar' },
        ],
      },
      {
        group: 'Triseps',
        items: [
          { name: 'Triseps Kabel Pushdown', sr: '3×12 təkrar' },
          { name: 'Fransız Press (OTT)', sr: '3×10 təkrar' },
          { name: 'Dips (Paralel qollar)', sr: '3×10 təkrar' },
        ],
      },
    ],
    exercises: [
      { name: 'Ştanqa ilə Bench Press', group: 'Döş', video: '/videos/bench.mp4', rest: 120, weight: '60 kq', sets: 3, reps: '10 təkrar', tip: 'Skapulanı sıxaraq endirin, bar döşün ortasına toxunsun.' },
      { name: 'Maili Xətavor Press', group: 'Döş', video: '/videos/bench.mp4', rest: 90, weight: '22 kq', sets: 3, reps: '12 təkrar', tip: '30° maili skamyada dirsəkləri tam açın.' },
      { name: 'Kabel Fly', group: 'Döş', video: '/videos/lateral.mp4', rest: 60, weight: '15 kq', sets: 3, reps: '12 təkrar', tip: 'Yüngül bükmə ilə qolları qövs şəklində birləşdirin.' },
      { name: 'Triseps Kabel Pushdown', group: 'Triseps', video: '/videos/pushdown.mp4', rest: 60, weight: '25 kq', sets: 3, reps: '12 təkrar', tip: 'Dirsəklər yanda sabit qalsın.' },
      { name: 'Fransız Press (OTT)', group: 'Triseps', video: '/videos/pushdown.mp4', rest: 60, weight: '20 kq', sets: 3, reps: '10 təkrar', tip: 'Başın arxasından tam uzadın.' },
      { name: 'Dips (Paralel qollar)', group: 'Triseps', video: '/videos/pushdown.mp4', rest: 90, weight: 'Bədən çəkisi', sets: 3, reps: '10 təkrar', tip: 'Bədəni dik saxlayın, aşağı enişə tam idarə edin.' },
    ],
    note: 'Hərəkət kartlarındakı nömrələrə toxunaraq setləri işarələ.',
    info: 'Bugünkü plan — Döş & Triseps: üst bədən gücü üçün 6 hərəkət.',
  },
  {
    day: 'Ç.a.',
    full: 'Çərşənbə axşamı',
    label: 'Bel & Biceps',
    sub: 'Arxa zonanın gücü',
    banner: 'BUGÜNKÜ PLAN',
    groups: [
      {
        group: 'Bel',
        items: [
          { name: 'Ştanqa ilə Deadlift', sr: '3×8 təkrar' },
          { name: 'Lat Pulldown', sr: '3×12 təkrar' },
          { name: 'Xətavor Row', sr: '3×10 təkrar' },
        ],
      },
      {
        group: 'Biceps',
        items: [
          { name: 'Ştanqa ilə Biceps Curl', sr: '3×10 təkrar' },
          { name: 'Hammer Curl', sr: '3×12 təkrar' },
          { name: 'Kabel Curl', sr: '3×12 təkrar' },
        ],
      },
    ],
    exercises: [
      { name: 'Ştanqa ilə Deadlift', group: 'Bel', video: '/videos/deadlift.mp4', rest: 150, weight: '80 kq', sets: 3, reps: '8 təkrar', tip: 'Bel düz qalsın, çəkiyi ayaqlarla qaldırın.' },
      { name: 'Lat Pulldown', group: 'Bel', video: '/videos/row.mp4', rest: 90, weight: '50 kq', sets: 3, reps: '12 təkrar', tip: 'Barı çiyin sümüyünə doğru çəkin.' },
      { name: 'Xətavor Row', group: 'Bel', video: '/videos/row.mp4', rest: 90, weight: '24 kq', sets: 3, reps: '10 təkrar', tip: 'Dirsəkləri gövdəyə yaxın aparın.' },
      { name: 'Ştanqa ilə Biceps Curl', group: 'Biceps', video: '/videos/curl.mp4', rest: 60, weight: '30 kq', sets: 3, reps: '10 təkrar', tip: 'Dirsəkləri yanda sabit saxlayın.' },
      { name: 'Hammer Curl', group: 'Biceps', video: '/videos/curl.mp4', rest: 60, weight: '14 kq', sets: 3, reps: '12 təkrar', tip: 'Növbəti tutuşla qaldırın.' },
      { name: 'Kabel Curl', group: 'Biceps', video: '/videos/curl.mp4', rest: 60, weight: '20 kq', sets: 3, reps: '12 təkrar', tip: 'Yuxarı nöqtədə 1 saniyə sıxın.' },
    ],
    note: 'Hərəkət kartlarındakı nömrələrə toxunaraq setləri işarələ.',
    info: 'Bugünkü plan — Bel & Biceps: arxa zonanın gücü üçün 6 hərəkət.',
  },
  {
    day: 'Çər',
    full: 'Çərşənbə',
    label: 'Ayaq & Qarın',
    sub: 'Aşağı bədən gücü',
    banner: 'BUGÜNKÜ PLAN',
    groups: [
      {
        group: 'Ayaq',
        items: [
          { name: 'Ştanqa ilə Squat', sr: '3×10 təkrar' },
          { name: 'Ayaq Press', sr: '3×12 təkrar' },
          { name: 'Ayaq Curl', sr: '3×12 təkrar' },
        ],
      },
      {
        group: 'Qarın',
        items: [
          { name: 'Plank', sr: '3×45 san' },
          { name: 'Qarın Crunch', sr: '3×15 təkrar' },
          { name: 'Asılı Ayaq Qaldırma', sr: '3×12 təkrar' },
        ],
      },
    ],
    exercises: [
      { name: 'Ştanqa ilə Squat', group: 'Ayaq', video: '/videos/squat.mp4', rest: 150, weight: '70 kq', sets: 3, reps: '10 təkrar', tip: 'Dizlər ayaq barmağı istiqamətində açılsın.' },
      { name: 'Ayaq Press', group: 'Ayaq', video: '/videos/leg.mp4', rest: 120, weight: '120 kq', sets: 3, reps: '12 təkrar', tip: 'Dizləri tam bükmədən əvvəl dayanın.' },
      { name: 'Ayaq Curl', group: 'Ayaq', video: '/videos/leg.mp4', rest: 60, weight: '40 kq', sets: 3, reps: '12 təkrar', tip: 'Hərəkəti yavaş, nəzarətli aparın.' },
      { name: 'Plank', group: 'Qarın', video: '/videos/core.mp4', rest: 60, weight: 'Bədən çəkisi', sets: 3, reps: '45 san', tip: 'Bədən bir düz xətt kimi qalsın.' },
      { name: 'Qarın Crunch', group: 'Qarın', video: '/videos/core.mp4', rest: 45, weight: 'Bədən çəkisi', sets: 3, reps: '15 təkrar', tip: 'Nəfəsi verərək yuxarı qalxın.' },
      { name: 'Asılı Ayaq Qaldırma', group: 'Qarın', video: '/videos/core.mp4', rest: 60, weight: 'Bədən çəkisi', sets: 3, reps: '12 təkrar', tip: 'Qalxarkən pelvisi yüngül yuxarı çevirin.' },
    ],
    note: 'Hərəkət kartlarındakı nömrələrə toxunaraq setləri işarələ.',
    info: 'Bugünkü plan — Ayaq & Qarın: aşağı bədən gücü üçün 6 hərəkət.',
  },
  {
    day: 'C.a.',
    full: 'Cümə axşamı',
    label: 'Çiyin & Biceps',
    sub: 'Çiyin forması və qol gücü',
    banner: 'BUGÜNKÜ PLAN',
    groups: [
      {
        group: 'Çiyin',
        items: [
          { name: 'Ştanqa ilə Çiyin Press', sr: '3×10 təkrar' },
          { name: 'Yana Qaldırma (Lateral)', sr: '3×12 təkrar' },
          { name: 'Face Pull', sr: '3×15 təkrar' },
        ],
      },
      {
        group: 'Biceps',
        items: [
          { name: 'Ştanqa ilə Biceps Curl', sr: '3×10 təkrar' },
          { name: 'Hammer Curl', sr: '3×12 təkrar' },
          { name: 'Kabel Curl', sr: '3×12 təkrar' },
        ],
      },
    ],
    exercises: [
      { name: 'Ştanqa ilə Çiyin Press', group: 'Çiyin', video: '/videos/press.mp4', rest: 120, weight: '40 kq', sets: 3, reps: '10 təkrar', tip: 'Bar çənə səviyyəsindən yuxarı sıxın.' },
      { name: 'Yana Qaldırma (Lateral)', group: 'Çiyin', video: '/videos/lateral.mp4', rest: 60, weight: '10 kq', sets: 3, reps: '12 təkrar', tip: 'Qolları çiyin səviyyəsindən yuxarı qaldırmayın.' },
      { name: 'Face Pull', group: 'Çiyin', video: '/videos/row.mp4', rest: 60, weight: '20 kq', sets: 3, reps: '15 təkrar', tip: 'Kabelli üzə doğru çəkin, skapulanı sıxın.' },
      { name: 'Ştanqa ilə Biceps Curl', group: 'Biceps', video: '/videos/curl.mp4', rest: 60, weight: '30 kq', sets: 3, reps: '10 təkrar', tip: 'Bədəni yelləmədən qaldırın.' },
      { name: 'Hammer Curl', group: 'Biceps', video: '/videos/curl.mp4', rest: 60, weight: '14 kq', sets: 3, reps: '12 təkrar', tip: 'Tam eniş ilə tam qalxış.' },
      { name: 'Kabel Curl', group: 'Biceps', video: '/videos/curl.mp4', rest: 60, weight: '20 kq', sets: 3, reps: '12 təkrar', tip: 'Sabit temp: 2 san yuxarı, 2 san aşağı.' },
    ],
    note: 'Hərəkət kartlarındakı nömrələrə toxunaraq setləri işarələ.',
    info: 'Bugünkü plan — Çiyin & Biceps: çiyin forması və qol gücü.',
  },
  {
    day: 'Cüm',
    full: 'Cümə',
    label: 'Kardio & Core',
    sub: 'Davamlılıq və yağ yandırma',
    banner: 'BUGÜNKÜ PLAN',
    groups: [
      {
        group: 'Kardio',
        items: [
          { name: 'İp Yolu (Treadmill)', sr: '3×10 dəq' },
          { name: 'Velosiped', sr: '2×10 dəq' },
        ],
      },
      {
        group: 'Funksional',
        items: [
          { name: 'Kettlebell Swing', sr: '3×15 təkrar' },
          { name: 'Burpee', sr: '3×12 təkrar' },
        ],
      },
      {
        group: 'Qarın',
        items: [{ name: 'Plank', sr: '3×60 san' }],
      },
    ],
    exercises: [
      { name: 'İp Yolu (Treadmill)', group: 'Kardio', video: '/videos/run.mp4', rest: 120, weight: '—', sets: 3, reps: '10 dəq', tip: 'Temp: 9 km/saat, maili 2%.' },
      { name: 'Velosiped', group: 'Kardio', video: '/videos/leg.mp4', rest: 90, weight: '—', sets: 2, reps: '10 dəq', tip: 'Müqavimət: orta səviyyə.' },
      { name: 'Kettlebell Swing', group: 'Funksional', video: '/videos/squat.mp4', rest: 60, weight: '16 kq', sets: 3, reps: '15 təkrar', tip: 'Gücü ombadan verin, qollarla sıçratmayın.' },
      { name: 'Burpee', group: 'Funksional', video: '/videos/core.mp4', rest: 60, weight: 'Bədən çəkisi', sets: 3, reps: '12 təkrar', tip: 'Tempi saxlayın, forma pozmayın.' },
      { name: 'Plank', group: 'Qarın', video: '/videos/core.mp4', rest: 45, weight: 'Bədən çəkisi', sets: 3, reps: '60 san', tip: 'Core-u bütün günə yorğunluq hissəsinə qədər saxlayın.' },
    ],
    note: 'Hərəkət kartlarındakı növrələrə toxunaraq setləri işarələ.',
    info: 'Bugünkü plan — Kardio & Core: davamlılıq və yağ yandırma.',
  },
  {
    day: 'Şən',
    full: 'Şənbə',
    label: 'Tam Bədən Funksional',
    sub: 'Bütün əzələ qrupları',
    banner: 'BUGÜNKÜ PLAN',
    groups: [
      {
        group: 'Ayaq',
        items: [
          { name: 'Qoblet Squat', sr: '3×15 təkrar' },
          { name: 'Dambıl Zıxması (Box Jump)', sr: '3×10 təkrar' },
        ],
      },
      {
        group: 'Bel',
        items: [
          { name: 'Ştanqa ilə Deadlift (yüngül)', sr: '3×10 təkrar' },
          { name: 'Təkbətək Row (Kettlebell)', sr: '3×12 təkrar' },
        ],
      },
      { group: 'Döş', items: [{ name: 'Yerə Təpik (Push-up)', sr: '3×15 təkrar' }] },
      { group: 'Çiyin', items: [{ name: 'Shoulder Press (Xətavor)', sr: '3×12 təkrar' }] },
    ],
    exercises: [
      { name: 'Qoblet Squat', group: 'Ayaq', video: '/videos/squat.mp4', rest: 90, weight: '24 kq', sets: 3, reps: '15 təkrar', tip: 'Kettlebellü döşə yaxın saxlayın.' },
      { name: 'Ştanqa ilə Deadlift (yüngül)', group: 'Bel', video: '/videos/deadlift.mp4', rest: 120, weight: '60 kq', sets: 3, reps: '10 təkrar', tip: 'Texnikaya diqqət: bel düz.' },
      { name: 'Yerə Təpik (Push-up)', group: 'Döş', video: '/videos/bench.mp4', rest: 60, weight: 'Bədən çəkisi', sets: 3, reps: '15 təkrar', tip: 'Bədən bir xətt kimi enib-qalxsın.' },
      { name: 'Dambıl Zıxması (Box Jump)', group: 'Ayaq', video: '/videos/squat.mp4', rest: 90, weight: '—', sets: 3, reps: '10 təkrar', tip: 'Yumşaq eniş edin.' },
      { name: 'Təkbətək Row (Kettlebell)', group: 'Bel', video: '/videos/row.mp4', rest: 60, weight: '16 kq', sets: 3, reps: '12 təkrar', tip: 'Gövdəni sabit saxlayın.' },
      { name: 'Shoulder Press (Xətavor)', group: 'Çiyin', video: '/videos/press.mp4', rest: 60, weight: '12 kq', sets: 3, reps: '12 təkrar', tip: 'Core-u sıxaraq sıxın yuxarı.' },
    ],
    note: 'Hərəkət kartlarındakı nömrələrə toxunaraq setləri işarələ.',
    info: 'Bugünkü plan — Tam Bədən Funksional: bütün əzələ qrupları.',
  },
  {
    day: 'Baz',
    full: 'Bazar',
    label: 'İstirahət & Bərpa',
    sub: 'Aktiv bərpa',
    banner: 'BƏRPA GÜNÜ',
    groups: [
      {
        group: 'Bərpa',
        items: [
          { name: 'Yüngül Gəzinti', sr: '1×30 dəq' },
          { name: 'Yoga Axını', sr: '1×20 dəq' },
          { name: 'Stretching', sr: '1×10 dəq' },
        ],
      },
    ],
    exercises: [
      { name: 'Yüngül Gəzinti', group: 'Bərpa', video: '/videos/run.mp4', rest: 0, weight: '—', sets: 1, reps: '30 dəq', tip: 'Açıq havada temp gəzinti.' },
      { name: 'Yoga Axını', group: 'Bərpa', video: '/videos/pulse.mp4', rest: 0, weight: '—', sets: 1, reps: '20 dəq', tip: 'Nəfəsə diqqət yetirin.' },
      { name: 'Stretching', group: 'Bərpa', video: '/videos/core.mp4', rest: 0, weight: '—', sets: 1, reps: '10 dəq', tip: 'Hər əzələ qrupunu 30 san uzadın.' },
    ],
    note: 'Bərpa günü — Bazar üçün yüngül aktivlik.',
    info: 'Bugün istirahət günüdür — yüngül bərpa hərəkətləri:',
  },
]

export function todayDayIndex(d = new Date()): number {
  const js = d.getDay() // 0=Bazar
  return js === 0 ? 6 : js - 1
}

// ---------- Mağazalar ----------

export type ShopBadge = 'Hit' | 'Endirim' | 'Yeni' | null

export interface ShopProduct {
  cat: string
  brand: string
  name: string
  ratings: number
  price: number
  oldPrice?: number
  badge: ShopBadge
  image: string
}

export interface ShopConfig {
  eyebrow: string
  title: string
  sub: string
  cats: string[]
  products: ShopProduct[]
}

export const SUPPLEMENT_SHOP: ShopConfig = {
  eyebrow: 'PreLife Gym · Qida əlavələri',
  title: 'Qida Əlavələri',
  sub: 'Protein, vitamin və digər əlavələr',
  cats: ['Hamısı', 'Protein', 'Kreatin və Amin', 'Vitamin və Minerallar', 'Enerji', 'Qəlyanaltı'],
  products: [
    { cat: 'Protein', brand: 'MAXPRO', name: 'Whey Protein 1 kq — Çiyələk', ratings: 124, price: 65, badge: 'Hit', image: '/images/sup-whey.jpg' },
    { cat: 'Qəlyanaltı', brand: 'MAXPRO', name: 'Protein Barları (12 ədəd)', ratings: 112, price: 24, badge: null, image: '/images/sup-bar.jpg' },
    { cat: 'Kreatin və Amin', brand: 'BULKLİNE', name: 'Kreatin Monohidrat 300 q', ratings: 97, price: 32, badge: 'Hit', image: '/images/sup-creatine.jpg' },
    { cat: 'Protein', brand: 'MAXPRO', name: 'İzolyat Protein 900 q — Şokolad', ratings: 88, price: 79, oldPrice: 92, badge: 'Endirim', image: '/images/sup-iso.jpg' },
    { cat: 'Vitamin və Minerallar', brand: 'VİTACORE', name: 'Multivitamin Kompleks (60 kapsula)', ratings: 73, price: 28, badge: null, image: '/images/sup-vitamin.jpg' },
    { cat: 'Vitamin və Minerallar', brand: 'VİTACORE', name: 'Omega-3 1000 mq (120 kapsula)', ratings: 66, price: 26, badge: null, image: '/images/sup-omega.jpg' },
    { cat: 'Protein', brand: 'BULKLİNE', name: 'Mass Gainer 3 kq — Vanil', ratings: 61, price: 70, badge: null, image: '/images/sup-mass.jpg' },
    { cat: 'Kreatin və Amin', brand: 'AMİNOX', name: 'BCAA 2:1:1 400 q — Limon', ratings: 54, price: 38, badge: null, image: '/images/sup-bcaa.jpg' },
    { cat: 'Enerji', brand: 'AMİNOX', name: 'Pre-Workout Enerji 300 q', ratings: 45, price: 45, oldPrice: 55, badge: 'Endirim', image: '/images/sup-preworkout.jpg' },
    { cat: 'Qəlyanaltı', brand: 'VİTACORE', name: 'Elektrolit İçki Dəsti (20 paket)', ratings: 39, price: 22, badge: 'Yeni', image: '/images/sup-electro.jpg' },
  ],
}

export const ACCESSORY_SHOP: ShopConfig = {
  eyebrow: 'PreLife Gym · Aksesuarlar və geyim',
  title: 'Aksesuarlar və Geyim',
  sub: 'İdman üçün geyim və aksesuarlar',
  cats: ['Hamısı', 'T-shirt və Mayka', 'Şalvar və Şort', 'Ayaqqabı', 'Aksesuarlar'],
  products: [
    { cat: 'Şalvar və Şort', brand: 'FLEXZONE', name: 'Kompresyon Şalvar «Flex»', ratings: 74, price: 49, oldPrice: 62, badge: 'Endirim', image: '/images/acc-leggings.jpg' },
    { cat: 'Aksesuarlar', brand: 'FLEXZONE', name: 'Treninq Əlcəkləri (Ventiliyasiyalı)', ratings: 67, price: 22, badge: null, image: '/images/acc-gloves.jpg' },
    { cat: 'Aksesuarlar', brand: 'FLEXZONE', name: 'Termos Butulka 750 ml', ratings: 63, price: 29, badge: null, image: '/images/acc-bottle.jpg' },
    { cat: 'Ayaqqabı', brand: 'STEPPRO', name: 'Cross-Treninq Ayaqqabısı «Raptor»', ratings: 58, price: 129, badge: 'Hit', image: '/images/acc-shoes.jpg' },
    { cat: 'Aksesuarlar', brand: 'TİTANFİT', name: 'Dəri Ağırlıq Kəməri 10 sm', ratings: 52, price: 59, badge: null, image: '/images/acc-belt.jpg' },
    { cat: 'T-shirt və Mayka', brand: 'SAĞLAM WEAR', name: 'Oversize T-shirt «BEAST»', ratings: 48, price: 35, badge: null, image: '/images/acc-tshirt.jpg' },
    { cat: 'Aksesuarlar', brand: 'STEPPRO', name: 'İdman Çantası 45L', ratings: 44, price: 69, badge: 'Yeni', image: '/images/acc-bag.jpg' },
    { cat: 'Şalvar və Şort', brand: 'SAĞLAM WEAR', name: 'Treninq Şortu «Air»', ratings: 41, price: 39, badge: null, image: '/images/acc-shorts.jpg' },
    { cat: 'T-shirt və Mayka', brand: 'SAĞLAM WEAR', name: 'İdman Mayka «SAĞLAM»', ratings: 36, price: 25, badge: null, image: '/images/acc-tank.jpg' },
    { cat: 'Aksesuarlar', brand: 'SAĞLAM WEAR', name: 'Snapback Şapka «SAĞLAM»', ratings: 29, price: 19, badge: null, image: '/images/acc-cap.jpg' },
  ],
}

export const EQUIPMENT_SHOP: ShopConfig = {
  eyebrow: 'PreLife Gym · İdman alətləri',
  title: 'İdman Alətləri',
  sub: 'Ev və zal üçün peşəkar avadanlıq',
  cats: ['Hamısı', 'Ştanqa və Diskilər', 'Xətavor və Kettlebell', 'Kardio Avadanlığı', 'Güc Qurğuları', 'Mat və Rezin'],
  products: [
    { cat: 'Mat və Rezin', brand: 'FLEXZONE', name: 'Rezin Halqalar Dəsti (5 ədəd)', ratings: 87, price: 29, oldPrice: 39, badge: 'Endirim', image: '/images/eq-bands.jpg' },
    { cat: 'Ştanqa və Diskilər', brand: 'IRONGRİP', name: 'Olimpiya Ştanqası 20 kq', ratings: 64, price: 289, oldPrice: 349, badge: 'Hit', image: '/images/eq-barbell.jpg' },
    { cat: 'Kardio Avadanlığı', brand: 'CARDİOMAX', name: 'İp Yolu T-500', ratings: 57, price: 1249, oldPrice: 1499, badge: 'Endirim', image: '/images/eq-treadmill.jpg' },
    { cat: 'Mat və Rezin', brand: 'FLEXZONE', name: 'Premium Yoga Matı 8 mm', ratings: 52, price: 35, badge: null, image: '/images/eq-mat.jpg' },
    { cat: 'Xətavor və Kettlebell', brand: 'IRONGRİP', name: 'Hex Xətavor Cütü 2×20 kq', ratings: 41, price: 149, badge: null, image: '/images/eq-dumbbells.jpg' },
    { cat: 'Güc Qurğuları', brand: 'TİTANFİT', name: 'Power Rack PR-900', ratings: 38, price: 1599, badge: 'Yeni', image: '/images/eq-rack.jpg' },
    { cat: 'Ştanqa və Diskilər', brand: 'IRONGRİP', name: 'Disk Dəsti 2×10 kq (Rezin)', ratings: 37, price: 89, badge: null, image: '/images/eq-barbell.jpg' },
    { cat: 'Xətavor və Kettlebell', brand: 'TİTANFİT', name: 'Kettlebell 16 kq', ratings: 33, price: 65, badge: null, image: '/images/eq-kettlebell.jpg' },
    { cat: 'Kardio Avadanlığı', brand: 'CARDİOMAX', name: 'Treninq Velosipedi V-300', ratings: 29, price: 899, badge: null, image: '/images/eq-bike.jpg' },
    { cat: 'Güc Qurğuları', brand: 'TİTANFİT', name: 'Tənzimlənən Skamya FB-7', ratings: 22, price: 249, badge: null, image: '/images/eq-bench.jpg' },
    { cat: 'Güc Qurğuları', brand: 'IRONGRİP', name: 'Kabel Krossover CC-2', ratings: 15, price: 1899, badge: null, image: '/images/eq-cable.jpg' },
  ],
}

// ---------- Zallar ----------

export interface Gym {
  name: string
  price: number
  region: string
  rating: number
  reviews: number
  desc: string
  tags: string[]
  extra: number
  image: string
}

export const GYMS: Gym[] = [
  {
    name: 'İron Health Club',
    price: 55,
    region: 'Bakı / Nərimanov',
    rating: 4.8,
    reviews: 214,
    desc: 'Bakının ən müasir fitnes klüblərindən biri — 2000 m² sahədə peşəkar güc zonası, geniş kardio hissə və şəxsi treninq kabineleri. Təcrübəli trennerlər və təmiz, havadar mühit.',
    tags: ['Wi-Fi', 'Parkovka', 'Sauna', 'Hovuz', 'Qrup dərsləri', 'Masaj'],
    extra: 4,
    image: '/images/gym-1.jpg',
  },
  {
    name: 'Aqua Fitness & Spa',
    price: 75,
    region: 'Bakı / Xətai',
    rating: 4.7,
    reviews: 189,
    desc: 'Hovuzlu lüks fitnes və spa mərkəzi. Üzgüçülük, pilates, yoga və ümumi fitness üçün ideal mühit. Məşqdən sonra sauna və masaj xidmətləri mövcuddur.',
    tags: ['Hovuz', 'Sauna', 'Masaj', 'Wi-Fi', 'Parkovka', 'Spa'],
    extra: 4,
    image: '/images/gym-2.jpg',
  },
  {
    name: 'Titan Strength Club',
    price: 50,
    region: 'Bakı / Yasamal',
    rating: 4.6,
    reviews: 156,
    desc: 'Güc idmanı sevərləri üçün ixtisaslaşmış klub. Olimpiya ştanqaları, böyük güc qurğuları, crossfit zonası və 24/7 iş rejimi.',
    tags: ['24/7', 'Wi-Fi', 'Parkovka', 'Crossfit', 'Güc zonası'],
    extra: 3,
    image: '/images/gym-3.jpg',
  },
  {
    name: 'Pulse Studio',
    price: 65,
    region: 'Bakı / Mərkəz',
    rating: 4.5,
    reviews: 98,
    desc: 'Butik kardio və qrup dərsləri studiyası. HIIT, spin, boks və rəqs əsaslı məşqlər. Müasir kardio avadanlıqları və enerjili atmosfer.',
    tags: ['Wi-Fi', 'Qrup dərsləri', 'HIIT', 'Spin', 'Boks', 'Rəqs'],
    extra: 4,
    image: '/images/gym-4.jpg',
  },
  {
    name: 'Grand Sport Complex',
    price: 60,
    region: 'Bakı / Badamdar',
    rating: 4.4,
    reviews: 132,
    desc: 'Böyük idman kompleksi — fitness zalı, yarış meydançası, treninq zalları və uşaq bölməsi. Bütün ailə üçün idman məkanı.',
    tags: ['Wi-Fi', 'Parkovka', 'Uşaq zonası', 'Üzgüçülük', 'Yarış meydançası', 'Kafe'],
    extra: 4,
    image: '/images/gym-5.jpg',
  },
  {
    name: 'Sumqayıt Athletic',
    price: 40,
    region: 'Sumqayıt / Mərkəz',
    rating: 4.3,
    reviews: 87,
    desc: 'Sumqayıtda 24/7 işləyən müasir zal. Gecə məşqləri üçün ideal — sakit atmosfer, tam avadanlıq və sərfəli qiymətlər.',
    tags: ['24/7', 'Wi-Fi', 'Parkovka', 'Güc zonası'],
    extra: 3,
    image: '/images/gym-6.jpg',
  },
]

// ---------- Bugünkü menyu ----------

export interface Meal {
  name: string
  kcal: number
  desc: string
}

export const ACTIVE_MEAL_PLAN = {
  name: 'Balanslı Başlanğıc',
  kind: 'Sağlamlıq',
  kcalTarget: 2000,
  meals: [
    { name: 'Səhər yeməyi', kcal: 450, desc: 'Yulaf ləpəsi, süd, 2 yumurta, gilas' },
    { name: 'Nahar', kcal: 620, desc: 'Qızardılmış toyuq, ət düyü, tərəvəz salatı' },
    { name: 'Şam yeməyi', kcal: 530, desc: 'Fırında somon, brokkoli, kinoa' },
    { name: 'Snach', kcal: 240, desc: 'Yunan qatığı, qoz, bal' },
  ] as Meal[],
}

// ---------- Qida planları ----------

export interface NutritionPlan {
  badge: ShopBadge
  name: string
  kind: string
  days: string
  kcal: number
  price: string
  macros: { label: string; value: string }[]
}

export const NUTRITION_PLANS: NutritionPlan[] = [
  {
    badge: 'Hit',
    name: 'Arıqlama Pro',
    kind: 'Arıqlama',
    days: '14 gün',
    kcal: 1600,
    price: '29 ₼/ay',
    macros: [
      { label: 'P', value: '130q' },
      { label: 'K', value: '140q' },
      { label: 'Y', value: '55q' },
    ],
  },
  {
    badge: 'Yeni',
    name: 'Vegan Balans',
    kind: 'Vegan',
    days: '21 gün',
    kcal: 1900,
    price: '25 ₼/ay',
    macros: [
      { label: 'P', value: '90q' },
      { label: 'K', value: '260q' },
      { label: 'Y', value: '65q' },
    ],
  },
  {
    badge: 'Yeni',
    name: 'Zülal Qalası',
    kind: 'Bol proteinli',
    days: '14 gün',
    kcal: 2400,
    price: '35 ₼/ay',
    macros: [
      { label: 'P', value: '220q' },
      { label: 'K', value: '240q' },
      { label: 'Y', value: '75q' },
    ],
  },
  {
    badge: null,
    name: 'Kütlə Artırma',
    kind: 'Kütlə',
    days: '30 gün',
    kcal: 2800,
    price: '35 ₼/ay',
    macros: [
      { label: 'P', value: '180q' },
      { label: 'K', value: '340q' },
      { label: 'Y', value: '85q' },
    ],
  },
  {
    badge: null,
    name: 'Yüksək Zülal Arıqlama',
    kind: 'Bol proteinli',
    days: '14 gün',
    kcal: 1800,
    price: '32 ₼/ay',
    macros: [
      { label: 'P', value: '170q' },
      { label: 'K', value: '120q' },
      { label: 'Y', value: '55q' },
    ],
  },
]

// ---------- Reseptlər ----------

export interface Recipe {
  badge: ShopBadge
  name: string
  cat: string
  level: string
  kcal: number
  time: number
  image: string
}

export const RECIPES: Recipe[] = [
  { badge: null, name: 'Yulaf Qatıq Bowl', cat: 'Səhər yeməyi', level: 'Çox asan', kcal: 380, time: 10, image: '/images/rec-oat.jpg' },
  { badge: null, name: 'Fırında Somon və Asparagus', cat: 'Əsas yemək', level: 'Orta', kcal: 480, time: 25, image: '/images/rec-salmon.jpg' },
  { badge: 'Hit', name: 'Qızardılmış Toyuq Düyü ilə', cat: 'Əsas yemək', level: 'Asan', kcal: 520, time: 30, image: '/images/rec-chicken.jpg' },
  { badge: null, name: 'Protein Pankeyk', cat: 'Səhər yeməyi', level: 'Asan', kcal: 340, time: 15, image: '/images/rec-pancakes.jpg' },
  { badge: null, name: 'Qırmızı Mərcimək Şorbası', cat: 'Şorba', level: 'Asan', kcal: 290, time: 40, image: '/images/rec-soup.jpg' },
  { badge: null, name: 'Yunan Qatığı Snach', cat: 'Snach', level: 'Çox asan', kcal: 220, time: 5, image: '/images/rec-yogurt.jpg' },
  { badge: null, name: 'Kinoa Salat Bowl', cat: 'Salat', level: 'Asan', kcal: 410, time: 20, image: '/images/rec-quinoa.jpg' },
  { badge: null, name: 'Yaşıl Protein Smoothie', cat: 'İçki', level: 'Çox asan', kcal: 260, time: 5, image: '/images/rec-smoothie.jpg' },
]

// ---------- Marketlər ----------

export interface PartnerMarket {
  level: string
  name: string
  region: string
  desc: string
  rating: number
  reviews: number
  tags: string[]
  hours: string
  phone: string
  image: string
}

export const MARKETS: PartnerMarket[] = [
  {
    level: '$',
    name: 'Bazar Tərəvəz — Xətai',
    region: 'Xətai',
    desc: 'Gündəlik səhərdən gətirilən ferma tərəvəzi, göyərti və mövsümi meyvələr — qiymət topdan satışa yaxındır.',
    rating: 4.8,
    reviews: 231,
    tags: ['Ferma məhsulları', 'Sərfəli qiymət', 'Topdan satış'],
    hours: '07:00 – 19:00',
    phone: '+994 55 210-77-33',
    image: '/images/market-3.jpg',
  },
  {
    level: '$$',
    name: 'Fresh Market Organic',
    region: 'Nərimanov',
    desc: 'Sertifikatlı organik məhsullar, geniş protein bölməsi (toyuq, hind, balıq, kəsmik) və səhərə çatdırılma.',
    rating: 4.7,
    reviews: 189,
    tags: ['Organik sertifikat', 'Protein bölməsi', 'Çatdırılma'],
    hours: '08:00 – 22:00',
    phone: '+994 12 445-11-22',
    image: '/images/market-1.jpg',
  },
  {
    level: '$$$',
    name: 'Vitamin Point',
    region: 'Səbail',
    desc: 'İdman qidası, vitaminlər və minerallar — kassada qidalanma məsləhəti və orijinallıq yoxlaması.',
    rating: 4.6,
    reviews: 143,
    tags: ['İdman qidası', 'Vitaminlər', 'Məsləhət'],
    hours: '09:00 – 21:00',
    phone: '+994 12 493-55-08',
    image: '/images/market-2.jpg',
  },
  {
    level: '$$$',
    name: 'BioStore Yasamal',
    region: 'Yasamal',
    desc: 'Qlükensiz, vegan və ekoloji təmiz məhsulların ixtisaslaşmış bölməsi — allergiyası olanlar üçün əlverişli.',
    rating: 4.5,
    reviews: 98,
    tags: ['Qlüten-free', 'Vegan bölmə', 'Ekoloji təmiz'],
    hours: '10:00 – 20:00',
    phone: '+994 12 402-19-76',
    image: '/images/market-4.jpg',
  },
]

// ---------- Dietoloqlar ----------

export interface Dietitian {
  exp: string
  name: string
  role: string
  price: number
}

export const DIETITIANS: Dietitian[] = [
  { exp: '9 il təcrübə', name: 'Nurlan Həsənli', role: 'Arıqlama üzrə dietoloq', price: 45 },
  { exp: '12 il təcrübə', name: 'Könül Məmmədova', role: 'Klinik dietoloq', price: 55 },
  { exp: '7 il təcrübə', name: 'Səbinə Rəhimova', role: 'İdman qidalanması', price: 50 },
  { exp: '8 il təcrübə', name: 'Emin Quliyev', role: 'Kütlə və güc qidalanması', price: 48 },
  { exp: '6 il təcrübə', name: 'Aytən Əsgərova', role: 'Bədən təhlili · yağ/kas nisbəti', price: 42 },
  { exp: '5 il təcrübə', name: 'Rəvan Cabbarlı', role: 'Sağlam qidalanma vərdişləri', price: 38 },
]

// ---------- Psixologiya: Nəfəs məşqi ----------

export interface BreathTechnique {
  name: string
  forWhat: string
  duration: number // saniyə (bir dövr)
  phases: { label: string; sec: number; scale: 'up' | 'hold' | 'down' }[]
}

export const BREATH_TECHNIQUES: BreathTechnique[] = [
  {
    name: '4-7-8 Nəfəsi',
    forWhat: 'Yuxu üçün',
    duration: 19,
    phases: [
      { label: 'Nəfəs al', sec: 4, scale: 'up' },
      { label: 'Saxla', sec: 7, scale: 'hold' },
      { label: 'Nəfəs ver', sec: 8, scale: 'down' },
    ],
  },
  {
    name: 'Box Nəfəs',
    forWhat: 'Diqqət üçün',
    duration: 16,
    phases: [
      { label: 'Nəfəs al', sec: 4, scale: 'up' },
      { label: 'Saxla', sec: 4, scale: 'hold' },
      { label: 'Nəfəs ver', sec: 4, scale: 'down' },
      { label: 'Saxla', sec: 4, scale: 'hold' },
    ],
  },
  {
    name: 'Sakitləşdirici',
    forWhat: 'Stres üçün',
    duration: 12,
    phases: [
      { label: 'Nəfəs al', sec: 4, scale: 'up' },
      { label: 'Nəfəs ver', sec: 8, scale: 'down' },
    ],
  },
  {
    name: 'Enerji Nəfəsi',
    forWhat: 'Səhər üçün',
    duration: 7,
    phases: [
      { label: 'Nəfəs al', sec: 2.5, scale: 'up' },
      { label: 'Nəfəs ver', sec: 2.5, scale: 'down' },
      { label: 'Saxla', sec: 2, scale: 'hold' },
    ],
  },
]

// ---------- Psixologiya: Proqramlar ----------

export interface PsyProgram {
  cat: string
  name: string
  badge: ShopBadge
  desc: string
  sessions: number
  minutes: number
}

export const PSY_PROGRAMS: PsyProgram[] = [
  {
    cat: 'Stres',
    name: 'Stresdən Sakitliyə',
    badge: 'Hit',
    desc: 'Elmi əsaslı addım-addım treklər — vərdişi sakitcə qurur, gərginliyi idarə etməyi öyrədir.',
    sessions: 7,
    minutes: 105,
  },
  {
    cat: 'Yuxu',
    name: 'Dərin Yuxu',
    badge: null,
    desc: 'Axşam sakitləşmə seansları — yuxuya keçidi yumşaldır, gecə oyanmalarını azaldır.',
    sessions: 5,
    minutes: 75,
  },
  {
    cat: 'Stres',
    name: 'Narahatlığa Qarşı',
    badge: 'Yeni',
    desc: 'Artan narahatlıq hissinə qarşı sekvensiya — hər sessiya bir texnika, hər texnika bir addım.',
    sessions: 8,
    minutes: 120,
  },
  {
    cat: 'Diqqət',
    name: 'Diqqət Məşqi',
    badge: null,
    desc: 'Konsentrasiyanı addım-addım quran treklər — iş və məşq zamanı diqqəti bir nöqtədə saxlamaq üçün.',
    sessions: 6,
    minutes: 90,
  },
  {
    cat: 'Motivasiya',
    name: 'İdman Motivasiyası',
    badge: null,
    desc: 'Məşqə getmək istəmədiyi günlər üçün — məqsədi xatırladan və iç enerji oyadan seanslar.',
    sessions: 6,
    minutes: 84,
  },
  {
    cat: 'Diqqət',
    name: 'Səhər Aydınlığı',
    badge: null,
    desc: 'Günə başlama ritualı — 12 dəqiqəlik səhər seansları ilə aydın və toplanmış başlanğıc.',
    sessions: 5,
    minutes: 60,
  },
]

// ---------- Psixologiya: Psixoloqlar, məşqlər, TDB videoları ----------

export interface PsixoloqSocial {
  instagram?: string
  linkedin?: string
  tiktok?: string
  youtube?: string
  web?: string
}

export interface Psixoloq {
  id: string
  name: string
  role: string
  tags: string[]
  exp: string
  price: number
  rating: number
  about: string
  methods: string[]
  /** Kartdakı portret şəkli */
  photo: string
  social?: PsixoloqSocial
}

export const PSIXOLOQLAR: Psixoloq[] = [
  {
    id: 'aysu',
    name: 'Aysu Əliyeva',
    role: 'Kliniki psixoloq',
    tags: ['Anksiyete', 'Panik atalar', 'Stress'],
    exp: '9 il təcrübə',
    price: 50,
    rating: 4.9,
    about: 'Narahatlıq, panik atalar və xroniki stress üzrə qısa müddətli effektiv sxemlər qurur.',
    methods: ['KDT', 'Metəqliq şüur', 'Nəfəs terapiyası'],
    photo: '/images/psixoloqlar/aysu.jpg',
    social: { instagram: 'https://instagram.com/dr.aysu.eliyeva', linkedin: 'https://linkedin.com/in/aysu-eliyeva-psixolog' },
  },
  {
    id: 'resad',
    name: 'Rəşad Əhmədov',
    role: 'İdman psixoloqu',
    tags: ['Motivasiya', 'Yarışma', 'Məşq disiplini'],
    exp: '11 il təcrübə',
    price: 55,
    rating: 4.8,
    about: 'İdmançılarla işləyir: məqsəd qoyma, yarış öncəsi gərginlik və məşq rejiminin saxlanması.',
    methods: ['Məqsəd mxanikası', 'Vizualizasiya', 'Özünütənzimləmə'],
    photo: '/images/psixoloqlar/resad.jpg',
    social: { instagram: 'https://instagram.com/resad.sportpsych', youtube: 'https://youtube.com/@ResadSportPsixologiya' },
  },
  {
    id: 'leyla',
    name: 'Ləyla Hüseynova',
    role: 'KDT terapevti',
    tags: ['Depressiya', 'Obsesiv fikirlər', 'Özünü tənqid'],
    exp: '7 il təcrübə',
    price: 45,
    rating: 4.9,
    about: 'Koqnitiv-davranış terapiyası ilə fikir vərdişlərini addım-addım yenidən qurur.',
    methods: ['KDT', 'Fikir jurnalı', 'Davranış eksperimentləri'],
    photo: '/images/psixoloqlar/leyla.jpg',
    social: { instagram: 'https://instagram.com/leyla.kdt.terapiya', linkedin: 'https://linkedin.com/in/leyla-huseynova-kdt' },
  },
  {
    id: 'tural',
    name: 'Tural Nağıyev',
    role: 'Ailə və münasibət terapevti',
    tags: ['Münasibətlər', 'Ailə', 'Ünsiyyət'],
    exp: '10 il təcrübə',
    price: 48,
    rating: 4.7,
    about: 'Cütlük və ailə seanslarında ünsiyyət bloklarını açır, "sakit dialoq" sxemi qurur.',
    methods: ['Emosional fokuslu terapiya', 'Sistemli yanaşma'],
    photo: '/images/psixoloqlar/tural.jpg',
    social: { instagram: 'https://instagram.com/tural.aile.terapiya', tiktok: 'https://tiktok.com/@tural.aile.terapiya' },
  },
  {
    id: 'nermin',
    name: 'Nərmin Soltanova',
    role: 'Stress menecmenti mütəxəssisi',
    tags: ['Burnout', 'Yuxu', 'Stress'],
    exp: '6 il təcrübə',
    price: 40,
    rating: 4.8,
    about: 'Yandırılma sindromu və yuxu pozğunluqları: bərpa planı, sərhədlər, yuxu gigiyenası.',
    methods: ['Yuxu gigiyenası', 'Bərpa planı', 'Relaksasiya'],
    photo: '/images/psixoloqlar/nermin.jpg',
    social: { instagram: 'https://instagram.com/nermin.stressfree', tiktok: 'https://tiktok.com/@nermin.soltanova' },
  },
  {
    id: 'elshad',
    name: 'Elşad Kərimli',
    role: 'NLP və motivasiya praktiki',
    tags: ['Motivasiya', 'Vərdişlər', 'Hədəflər'],
    exp: '8 il təcrübə',
    price: 42,
    rating: 4.6,
    about: 'Vərdiş döngələrini və hədəf sxemlərini qurur — kiçik addımlarla böyük dəyişiklik.',
    methods: ['NLP', 'Vərdiş dizaynı', 'Mentorluq'],
    photo: '/images/psixoloqlar/elshad.jpg',
    social: { instagram: 'https://instagram.com/elshad.kerimli.nlp', youtube: 'https://youtube.com/@ElshadKerimli' },
  },
  {
    id: 'gunel',
    name: 'Günel Məmmədova',
    role: 'Uşaq və yeniyetmə psixoloqu',
    tags: ['Uşaq', 'Yeniyetmə', 'Dinləmə'],
    exp: '5 il təcrübə',
    price: 38,
    rating: 4.7,
    about: 'Uşaqlarda özgüvən, şagvigasiya və emosional tənzimləmə üzrə oyunla terapiya.',
    methods: ['Oyun terapiyası', 'Emosional tənzimləmə'],
    photo: '/images/psixoloqlar/gunel.jpg',
    social: { instagram: 'https://instagram.com/gunel.psych.kids', web: 'https://gunel-psi.az' },
  },
  {
    id: 'kamran',
    name: 'Kamran Yusifov',
    role: 'Travma terapiyası (EMDR)',
    tags: ['Travma', 'Qorxular', 'Bərpa'],
    exp: '12 il təcrübə',
    price: 60,
    rating: 5.0,
    about: 'EMDR ilə travmatik xatirələrin emalı — təhlükəsiz, addım-addım bərpa prosesi.',
    methods: ['EMDR', 'Təhlükəsizlik texnikaları'],
    photo: '/images/psixoloqlar/kamran.jpg',
    social: { instagram: 'https://instagram.com/kamran.yusifov.emdr', linkedin: 'https://linkedin.com/in/kamran-yusifov-emdr' },
  },
]

/**
 * Deterministik "məşğul saatlar" — hər psixoloqun hər gün üçün sabit
 * toxunulmaz görüşləri (başqa müştərilərin bronları kimi).
 * Eyni (psixoloq, tarix) cütlüyü həmişə eyni nəticəni verir.
 */
export function takenTimesFor(psixologId: string, date: string): string[] {
  let h = 0
  const s = `${psixologId}|${date}`
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  // mulberry32
  let a = h
  const rnd = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const count = 2 + Math.floor(rnd() * 3) // 2–4 məşğul slot
  const out = new Set<string>()
  let guard = 0
  while (out.size < count && guard++ < 40) {
    const hh = 9 + Math.floor(rnd() * 11) // 09:00 – 19:45
    const mm = [0, 15, 30, 45][Math.floor(rnd() * 4)]
    out.add(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`)
  }
  return Array.from(out).sort()
}

/** Seansın müddəti (dəqiqə) — bron toqquşması interval ilə yoxlanılır */
export const SESSION_DURATION_MIN = 50

/** Seans mövzuları — bron zamanı seçilir */
export const SESSION_TOPICS = [
  'İlk görüş',
  'Anksiyete',
  'Stress',
  'Yuxu',
  'Münasibətlər',
  'Motivasiya',
]

/** Zehin məşqləri — interaktiv rejimlər */
export interface MindExercise {
  id: string
  name: string
  goal: string
  dur: string
  kind: 'grounding' | 'bodyscan' | 'pmr' | 'breath' | 'thoughts'
  desc: string
}

export const MIND_EXERCISES: MindExercise[] = [
  {
    id: 'grounding',
    name: '5-4-3-2-1 diqqət məşqi',
    goal: 'Panik hiss və zaman gərginliyi',
    dur: '3 dəq',
    kind: 'grounding',
    desc: 'Hazırda nə gördüyünü, eşitdiyini, toxunduğununu say — diqqət bədənə qayıdır.',
  },
  {
    id: 'bodyscan',
    name: 'Bədən skanı',
    goal: 'Gizli gərginliyi tapıb buraxmaq',
    dur: '3 dəq',
    kind: 'bodyscan',
    desc: 'Başdan ayağa 8 zonası gəz — hər zonada gərginliyi fərq et və nəfəslə burax.',
  },
  {
    id: 'pmr',
    name: 'Gərginlik–gevşəm (PMR)',
    goal: 'Ağrılı və yıxıcı gərginlik',
    dur: '4 dəq',
    kind: 'pmr',
    desc: 'Əzələ qruplarını ardıcıl gərginləşdir və burax — fərq hissi yaranır.',
  },
  {
    id: 'thoughts',
    name: 'Fikir qeydi (KDT)',
    goal: 'Qara fikirləri balanslaşdırmaq',
    dur: '5 dəq',
    kind: 'thoughts',
    desc: 'Vəziyyəti, avtomatik fikri və dəlilləri yaz — balanslı nəticə görünür.',
  },
]

/** TDB videoları — təbii sakitləşdirici səhnələr */
export interface TdbVideo {
  id: string
  title: string
  cat: 'Sakitləşmə' | 'Yuxu' | 'Diqqət' | 'Dincəlmə'
  dur: string
  file: string
  poster: string
  desc: string
}

export const TDB_VIDEOS: TdbVideo[] = [
  {
    id: 'ocean',
    title: 'Dəniz dalğaları',
    cat: 'Sakitləşmə',
    dur: '1:30',
    file: '/videos/tdb/ocean.mp4',
    poster: '/videos/tdb/posters/ocean.jpg',
    desc: 'Gün batımı dalğaları və real okean səsi — ürək ritmini yumşaldır.',
  },
  {
    id: 'rain',
    title: 'Yağış pəncərədə',
    cat: 'Yuxu',
    dur: '1:30',
    file: '/videos/tdb/rain.mp4',
    poster: '/videos/tdb/posters/rain.jpg',
    desc: 'Şüşədə sürüşən damcılar və sərin yağış səsi — yuxu öncəsi fon.',
  },
  {
    id: 'fire',
    title: 'Ocaq alovu',
    cat: 'Dincəlmə',
    dur: '1:30',
    file: '/videos/tdb/fire.mp4',
    poster: '/videos/tdb/posters/fire.jpg',
    desc: 'İsti alov rəqsi və çıtıltısı — axşam rahatlığı üçün hipnotik səhnə.',
  },
  {
    id: 'forest',
    title: 'Dumanlı meşə',
    cat: 'Diqqət',
    dur: '1:30',
    file: '/videos/tdb/forest.mp4',
    poster: '/videos/tdb/posters/forest.jpg',
    desc: 'Səhər dumanı, quş səsləri — diqqəti toplayan aydın mənzərə.',
  },
  {
    id: 'waterfall',
    title: 'Şəlalə',
    cat: 'Sakitləşmə',
    dur: '1:30',
    file: '/videos/tdb/waterfall.mp4',
    poster: '/videos/tdb/posters/waterfall.jpg',
    desc: 'Dağ şəlaləsinin davamlı səsi — ağlı yuyan təbii ağ parazit.',
  },
  {
    id: 'snow',
    title: 'Qarlı dağlar',
    cat: 'Dincəlmə',
    dur: '1:30',
    file: '/videos/tdb/snow.mp4',
    poster: '/videos/tdb/posters/snow.jpg',
    desc: 'Qar örtüklü zirvələr və küləyin səsi — geniş, təmiz mənzərə.',
  },
  {
    id: 'lake',
    title: 'Sakit göl',
    cat: 'Sakitləşmə',
    dur: '1:30',
    file: '/videos/tdb/lake.mp4',
    poster: '/videos/tdb/posters/lake.jpg',
    desc: 'Göl səthində suyun yumşaq ləpələri — dərin nəfəs üçün fon.',
  },
  {
    id: 'stars',
    title: 'Ulduzlu səma',
    cat: 'Yuxu',
    dur: '1:30',
    file: '/videos/tdb/stars.mp4',
    poster: '/videos/tdb/posters/stars.jpg',
    desc: 'Ulduzların sürüşməsi və cırcırə səsi — gecə yuxusuna keçid.',
  },
]

/** Jurnal üçün təsadüfi suallar */
export const JOURNAL_PROMPTS = [
  'Bu gün məni nə gözlədi və necə cavab verdim?',
  'Bugün hansı kiçik şey məni güldürdü?',
  'Bədənim bu gün nə demək istəyirdi?',
  'Bu gündən nəyi öyrəndim — yarın nə edərəm?',
  'Hansı fikir bugün ən çox yer yedi?',
  'Bu gün kimə və ya nəyə minnətdaram?',
  'Enerjim hansı saatda yüksəldi, hansında düşdü?',
  'Stresli anım hansı idi — bədənim necə reaksiya verdi?',
  'Bu gün özümə necə davrandım?',
  'Bir cümlə ilə bugünü xarakterizə et.',
]

// ---------- Psixologiya: Əhval oyunları ----------

/** Emosiya çipləri — "İndi nə hiss edirsən?" (Əhvalım bölməsi) */
export interface EmotionChip {
  emoji: string
  label: string
  meaning: string
  tip: string
  /** Tövsiyə olunan bölmə */
  view?: 'tdb-videolari' | 'mesqler' | 'gundelik' | 'ehvalim'
}

export const EMOTIONS: EmotionChip[] = [
  { emoji: '🥰', label: 'Xoşbəxt', meaning: 'Gün yaxşı gedir — bu hissi qeyd etmək lazımdır', tip: 'Bu hissi jurnala yaz — harda saxlamaq istədiyini unutma.', view: 'gundelik' },
  { emoji: '😌', label: 'Sakit', meaning: 'Daxili sakitlik — qiymətli vəziyyət', tip: 'Sakitliyi dərinləşdir: 1.5 dəqiqəlik TDB səhnəsi aç.', view: 'tdb-videolari' },
  { emoji: '😰', label: 'Narahat', meaning: 'Narahatlıq bədəndədirsə, nəfəs ilk yardım', tip: '4-7-8 nəfəs məşqini 4 dövr et — ürək döyünməsi yumşalır.', view: 'mesqler' },
  { emoji: '😢', label: 'Kədərli', meaning: 'Kədər danılmaq deyil, dinlənmək istəyir', tip: 'Jurnala 5 dəqiqə sərbəst yaz — heç kim oxumayacaq.', view: 'gundelik' },
  { emoji: '😠', label: 'Qızğın', meaning: 'Qəzəb enerjidir — yönü dəyişməlidir', tip: '5-4-3-2-1 məşqi ilə diqqəti bədənə qaytar.', view: 'mesqler' },
  { emoji: '😕', label: 'Qərarsız', meaning: 'Seçim qorxusu yorğunluq verir', tip: 'Bu gün üçün bir kiçik qərar ver və jurnala yaz.', view: 'gundelik' },
  { emoji: '🥱', label: 'Yorğun', meaning: 'Bədən bərpa istəyir', tip: 'Ulduzlu səma və ya yağış səhnəsi ilə 10 dəqiqə gözlərini dincəlt.', view: 'tdb-videolari' },
  { emoji: '🤩', label: 'Həvəsli', meaning: 'Enerji yüksəkdir — istiqamət ver', tip: 'Enerji nəfəsi + bu həvəsi hədəfə çevir: jurnala yaz.', view: 'mesqler' },
  { emoji: '😶', label: 'Boş', meaning: 'Hisssizlik — yığılma əlaməti ola bilər', tip: 'Bədən skanı et: bədən harda bloklanıb?', view: 'mesqler' },
  { emoji: '😬', label: 'Gərgin', meaning: 'Əzələlərdə gərginlik yığılıb', tip: 'Gərginlik-gevşəm (PMR) məşqi 6 qrupu ardıcıl buraxır.', view: 'mesqler' },
]

/** Psixoloji oyun — "Daxili səs" kartları */
export interface PsyCard {
  emoji: string
  title: string
  text: string
  cat: 'Şəfqət' | 'Diqqət' | 'Davranış' | 'Refleksiya'
}

export const PSY_CARDS: PsyCard[] = [
  { emoji: '🙏', title: '3 dəqiqəlik təşəkkür', text: 'Bu həftə minnətdar olduğun 3 şeyi yaz — dəqiqəsi olsa da yaz. Beyin "axtarış rejiminə" keçir və əhval yuxarı sürüşür.', cat: 'Şəfqət' },
  { emoji: '💌', title: 'Gələcəkdən məktub', text: 'Özünə 5 il sonrakı məktub yaz: səni nə gözləyir, nəyə görə qürur duyacaq? Bir cümlə kifayətdir.', cat: 'Refleksiya' },
  { emoji: '🕵️', title: 'Enerji oğruları', text: 'Bu həftə enerjini oğrulayan 3 şeyi adlandır. Birini bu həftə azalt — yalnız birini.', cat: 'Davranış' },
  { emoji: '🫂', title: 'Şəfqət cümləsi', text: 'Yaxın dostun səhv etsəydi nə deyərdin? Həmin cümləni indi özünə de — səslə və ya yazılı.', cat: 'Şəfqət' },
  { emoji: '🏷️', title: 'Qorxunun adı', text: 'Bu həftəki bir qorxunu bir kəlmə ilə adlandır. Sonra ona "bəs nə dəlil var?" de — balanslı cavabı yaz.', cat: 'Refleksiya' },
  { emoji: '🏆', title: 'Kiçik qələbə', text: 'Bu gün etdiyin 1 kiçik yaxşı şeyi tap — çəkilərin düzgün qaldırılması da sayılır. Adını yaz.', cat: 'Şəfqət' },
  { emoji: '🚶', title: 'Telefonsuz gəzinti', text: '10 dəqiqə gəz — telefon evdə. Gedərək gördüyün 3 rəngi yadda saxla, qayıdanda yaz.', cat: 'Davranış' },
  { emoji: '📵', title: 'Rəqəmsal dieta', text: 'Bir saat telefonu başqa otağa qoy. Canı sıxılarsa: bu, beynin dopamin əksərəksiyasıdır — keçəcək.', cat: 'Davranış' },
  { emoji: '🌬️', title: 'Nəfəs fasiləsi', text: '3 dərin nəfəs al: hər birində çiyinləri qulaqlara qaldır, burax. Alın və çənə yumşalır — bunu indi et.', cat: 'Diqqət' },
  { emoji: '🌙', title: 'Yuxu ritualı', text: 'Bu axşam 3 addımlı ritual qur: işıq, ekransız 20 dəqiqə, bir dəqiqə nəfəs. Yuxu dərinliyi dəyişir.', cat: 'Davranış' },
  { emoji: '💬', title: 'Dialoq tamiri', text: 'Bir insana bu gün 1 səmimi mesaj yaz — təşəkkür, sual və ya sadəcə "necəsən?". Əlaqə qidalanır.', cat: 'Davranış' },
  { emoji: '👁️', title: 'Kənardan müşahidə', text: '5 dəqiqə özünü kənardan izlə: fikirlər gəlib gedir — sən onlara baxırsan. Bu, aralıq hisslərin əsasıdır.', cat: 'Diqqət' },
]

// ---------- Qidalanma: vaxta görə menyu ----------

/** Saat aralığına görə aktiv yemək pəncərəsi (Bugünkü menyu) */
export interface MealWindow {
  key: string
  label: string
  /** Saat (onluq): 5 → 05:00 */
  from: number
  to: number
  meal: string
  recipeName: string
  hint: string
}

export const MEAL_WINDOWS: MealWindow[] = [
  { key: 'seher', label: 'Səhər', from: 5, to: 11, meal: 'Səhər yeməyi', recipeName: 'Yulaf Qatıq Bowl', hint: 'Günə zülalla başla — 07:00-09:00 arası ideal pəncərə.' },
  { key: 'nahar', label: 'Nahar', from: 11, to: 15, meal: 'Nahar', recipeName: 'Qızardılmış Toyuq Düyü ilə', hint: 'Günün əsas yeməyi — 12:30-14:00 arası enerji zirvəsi üçün.' },
  { key: 'snach', label: 'Snach', from: 15, to: 18.5, meal: 'Snach', recipeName: 'Yunan Qatığı Snach', hint: 'Axşam məşqindən öncə yüngül zülal dozası.' },
  { key: 'sam', label: 'Şam', from: 18.5, to: 23, meal: 'Şam yeməyi', recipeName: 'Fırında Somon və Asparagus', hint: 'Yatmağa 2-3 saat qalmış yüngül şam — yuxunu qoruyur.' },
  { key: 'gece', label: 'Gecə', from: 23, to: 5, meal: 'Gecə snachı', recipeName: 'Yaşıl Protein Smoothie', hint: 'Ac oyanırsansa yüngül saxla — ağır yemək yuxunu pozur.' },
]

// ---------- Kitablar ----------

export interface ShelfBook {
  badge: ShopBadge
  name: string
  author: string
  cats: string[]
  image: string
  featured?: boolean
}

export const BOOKS: ShelfBook[] = [
  { badge: null, name: 'Atom Vərdişlər', author: 'James Clear', cats: ['Zehin & Vərdişlər', 'İdmana Yeni Başlayanlar'], image: '/images/book-atomic.jpg', featured: true },
  { badge: 'Hit', name: 'Ağrı Məni Dayandıra Bilməz', author: 'David Goggins', cats: ['İdmana Yeni Başlayanlar', 'Zehin & Vərdişlər'], image: '/images/book-goggins.jpg', featured: true },
  { badge: null, name: 'Dərin İş', author: 'Cal Newport', cats: ['Diqqət & Karyera'], image: '/images/book-deep.jpg', featured: true },
  { badge: null, name: 'Niyə Yatıırıq', author: 'Matthew Walker', cats: ['Sağlam Bədən'], image: '/images/book-sleep.jpg' },
  { badge: null, name: 'Mənlik: Yeni Psixologiya', author: 'Carol S. Dweck', cats: ['Zehin & Vərdişlər', 'Diqqət & Karyera'], image: '/images/book-mindset.jpg', featured: true },
  { badge: null, name: 'Mülahizələr', author: 'Marcus Aurelius', cats: ['Zehin & Vərdişlər'], image: '/images/book-meditations.jpg' },
  { badge: null, name: 'Ölməmək Üçün', author: 'Michael Greger', cats: ['Sağlam Bədən', 'Qidalanma Əsasları'], image: '/images/book-notdie.jpg' },
  { badge: null, name: 'Vərdişlərin Gücü', author: 'Charles Duhigg', cats: ['Zehin & Vərdişlər'], image: '/images/book-habit.jpg' },
  { badge: null, name: 'Böyük, Arıq, Güclü', author: 'Michael Matthews', cats: ['İdmana Yeni Başlayanlar', 'Sağlam Bədən'], image: '/images/book-bls.jpg' },
  { badge: 'Yeni', name: 'Qlükoza İnqilabı', author: 'Jessie Inchauspé', cats: ['Qidalanma Əsasları', 'Sağlam Bədən'], image: '/images/book-glucose.jpg' },
  { badge: null, name: 'Sürətli və Yavaş Təfəkkür', author: 'Daniel Kahneman', cats: ['Diqqət & Karyera', 'Zehin & Vərdişlər'], image: '/images/book-thinking.jpg' },
  { badge: null, name: 'Doğma Yüyürərək', author: 'Christopher McDougall', cats: ['İdmana Yeni Başlayanlar'], image: '/images/book-born.jpg' },
]

export const BOOK_CATS = ['Hamısı', 'İdmana Yeni Başlayanlar', 'Zehin & Vərdişlər', 'Diqqət & Karyera', 'Sağlam Bədən', 'Qidalanma Əsasları']

// ---------- Oxu dairələri ----------

export interface ReadingCircle {
  name: string
  book: string
  desc: string
  schedule: string
  moderator: string
  members: number
  capacity: number
}

export const READING_CIRCLES: ReadingCircle[] = [
  {
    name: 'Vərdiş Kitab Dairəsi',
    book: 'Atom Vərdişlər',
    desc: 'Həftədə 2 fəsil — müzakirə, vərdiş seçimi və növbəti həftənin nəticə şərhli.',
    schedule: 'Şənbə, 18:00',
    moderator: 'Aysel Məmmədova',
    members: 12,
    capacity: 20,
  },
  {
    name: 'Stoik Səhərlər',
    book: 'Mülahizələr',
    desc: 'Səhər kofe mərasimi ilə birlikdə Marcus Aurelius oxumaları — 15 dəqiqə səsləndirmə + müzakirə.',
    schedule: 'Bazar, 10:00',
    moderator: 'Elnur Səfərov',
    members: 8,
    capacity: 15,
  },
  {
    name: 'İdman Zehni',
    book: 'Ağrı Məni Dayandıra Bilməz',
    desc: 'İdman psixoloqu moderatorluğunda Goggins kitabı üzərində motivasiya dairəsi.',
    schedule: 'Çərşənbə, 19:30',
    moderator: 'Rəşad Əhmədov',
    members: 15,
    capacity: 20,
  },
  {
    name: 'Qidalanma Klubu',
    book: 'Qlükoza İnqilabı',
    desc: 'Həftəlik eksperimentlərlə müşayiət olunan oxu dairəsi — qlükometr ilə öz datanı topla.',
    schedule: 'Cümə axşamı, 18:30',
    moderator: 'Nərmin Quliyeva',
    members: 9,
    capacity: 16,
  },
]

// ---------- Oxu məkanları ----------

export interface ReadingVenue {
  name: string
  region: string
  desc: string
  rating: number
  reviews: number
  tags: string[]
  hours: string
  phone: string
  image: string
}

export const READING_VENUES: ReadingVenue[] = [
  {
    name: 'Lampka Book Café',
    region: 'Yasamal',
    desc: 'Sakit küçə başında kitab kafesi — isti işıq, desertlər, axşam saatlarında audio kitab dinləmə üçün qulaqlıq zəvəri.',
    rating: 4.9,
    reviews: 134,
    tags: ['Axşam rejimi', 'Audio kitablar', 'Desertlər'],
    hours: '11:00 – 00:00',
    phone: '+994 50 777-19-23',
    image: '/images/venue-4.jpg',
  },
  {
    name: 'Kitab Kafe Nurlan',
    region: 'İçəri Şəhər',
    desc: 'Qədivar divarları arasında mini kitabxana — 2000+ kitab, səssiz zona və gündə 2 saat pulsuz Wi-Fi.',
    rating: 4.8,
    reviews: 156,
    tags: ['Səssiz zona', 'Kitabxana', 'Wi-Fi'],
    hours: '09:00 – 23:00',
    phone: '+994 12 492-40-15',
    image: '/images/venue-1.jpg',
  },
  {
    name: 'Səssiz Zal — Mərkəzi Kitabxana',
    region: 'Səbail',
    desc: 'Tam səssiz oxu zalı — fərdi iş masaları, Günəş işığı və daxil olmaq pulsuzdur; səhər saatları ən sakit vaxtdır.',
    rating: 4.7,
    reviews: 203,
    tags: ['Tam səssiz', 'İş masaları', 'Pulsuz giriş'],
    hours: '10:00 – 20:00',
    phone: '+994 12 493-11-28',
    image: '/images/venue-2.jpg',
  },
  {
    name: 'Oxu Otağı Coffee Point',
    region: 'Nəsimi',
    desc: 'Böyük pəncərələrdən təbii işıq düşən oxu otağı — həftəlik oxu dairələri və special qəhvə seçimi.',
    rating: 4.6,
    reviews: 98,
    tags: ['Oxu dairələri', 'Wi-Fi', 'Təbii işıq'],
    hours: '08:00 – 22:00',
    phone: '+994 55 320-88-41',
    image: '/images/venue-3.jpg',
  },
]

// ---------- Abunəlik ----------

export interface SubPackage {
  id: 'telebe' | 'pro' | 'plus'
  name: string
  desc: string
  note: string
  multiplier: number
  popular?: boolean
}

export const SUB_PACKAGES: SubPackage[] = [
  { id: 'telebe', name: 'Telebə', desc: 'Tələbələr üçün 30% endirim', note: '−30% endirim', multiplier: 0.7 },
  { id: 'pro', name: 'Pro', desc: '7 gün pulsuz sınaq', note: 'Standart tarif', multiplier: 1, popular: true },
  { id: 'plus', name: 'Plus', desc: 'Şəxsi məşqçi + nutrisioloq dəstəyi', note: '+25% premium', multiplier: 1.25 },
]

export interface SubModule {
  id: string
  name: string
  desc: string
  price: number
}

export const SUB_MODULES: SubModule[] = [
  { id: 'idman', name: 'İdman planı', desc: 'Şəxsi həftəlik məşq proqramı', price: 15 },
  { id: 'qidalanma', name: 'Gündəlik qidalanma', desc: 'Bugünkü menyu, reseptlər və su izləməsi', price: 12 },
  { id: 'psixologiya', name: 'Psixologiya', desc: 'Nəfəs məşqləri, proqramlar və mentor seansları', price: 20 },
  { id: 'kitablar', name: 'Kitablar', desc: 'Kolleksiyalar, xülasələr və oxu dairələri', price: 8 },
]

// ---------- Tarix formatı ----------

export function formatAzDate(d = new Date()): string {
  const days = ['Bazar', 'Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə']
  const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr']
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`
}

// ---------- İnkişaf — statik placeholder qeydlər ----------

export interface DailyLogRow {
  date: string
  weightKg: number | null
  cardioMin: number | null
  sleepH: number | null
}

/** Yerli vaxta görə 'YYYY-MM-DD' */
export function isoDate(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Son n günün tarixləri (köhnədən yeniyə) */
export function recentDates(n: number, from = new Date()): string[] {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(from)
    d.setDate(from.getDate() - (n - 1 - i))
    return isoDate(d)
  })
}

/**
 * Deterministik statik placeholder qeydlər — serverə ehtiyac yoxdur,
 * dərhal yüklənir. Çəki yumşaq düşür (79.6 → 76.4), yuxu/kardio dalğalı.
 */
export function buildPlaceholderLogs(dates: string[]): DailyLogRow[] {
  const wiggle = [0.0, 0.15, -0.1, 0.2, -0.05, 0.1, -0.15]
  const sleepBase = [7.5, 6.5, 8.0, 7.0, 8.5, 7.5, 6.0]
  const cardioBase = [20, 0, 25, 15, 0, 30, 0]
  const n = dates.length
  return dates.map((date, i) => {
    const t = n <= 1 ? 0 : i / (n - 1) // 0 → 1 arası
    return {
      date,
      weightKg: Math.round((79.6 - t * 3.2 + wiggle[i % 7]) * 10) / 10,
      sleepH: sleepBase[i % 7],
      cardioMin: cardioBase[i % 7],
    }
  })
}

