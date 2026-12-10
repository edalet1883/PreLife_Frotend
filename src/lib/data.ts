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

// ---------- Məhsullar (market kataloqu) ----------

export interface HallProduct {
  name: string
  /** 100 qram üçün */
  kcal: number
  protein: number
  carbs: number
  fat: number
  tags: string[]
  /** Seçim məsləhəti */
  tip: string
}

export interface ProductHall {
  id: string
  name: string
  /** Marketdə harda yerləşir */
  where: string
  desc: string
  products: HallProduct[]
}

export const PRODUCT_HALLS: ProductHall[] = [
  {
    id: 'protein',
    name: 'Protein zalı',
    where: 'Soyuducu vitrinlər və konserv rəfləri',
    desc: 'Zülalın əsas mənbələri — toyuq, balıq, yumurta, kəsmik. Bir porsiya zülal (25–30 q) günün istənilən vaxtı bədənin təmir üçün "tikinti materialı"dır.',
    products: [
      { name: 'Toyuq döş (file)', kcal: 120, protein: 23, carbs: 0, fat: 2.6, tags: ['Arıqlama', 'Zülal'], tip: 'Rəngi çəhrayımtıl, dadı yox — bozmtıl çalar varsa alma.' },
      { name: 'Mal əti (file)', kcal: 250, protein: 26, carbs: 0, fat: 17, tags: ['Kütlə', 'Zülal'], tip: 'Az yağlı hissələr: file, bel. 1 dəfədə 200–250 q kifayətdir.' },
      { name: 'Somon file', kcal: 208, protein: 20, carbs: 0, fat: 13, tags: ['Omega-3', 'Zülal'], tip: 'Donmuş seçəndə buz qatı nazik olsun — qalın qat ətın ağırlığını artırır.' },
      { name: 'Tuna (suda konserv)', kcal: 116, protein: 26, carbs: 0, fat: 1, tags: ['Arıqlama', 'Zülal'], tip: 'Yalnız suda olanı götür — yağda olanı kaloriya 2 dəfə çoxdur.' },
      { name: 'Yumurta', kcal: 155, protein: 13, carbs: 1.1, fat: 11, tags: ['Zülal', 'Səhər'], tip: 'Kabığı mat və bərk — parlaq kabıq təzə deyil deməkdir.' },
      { name: 'Kəsmik (5%)', kcal: 121, protein: 17, carbs: 3, fat: 5, tags: ['Arıqlama', 'Zülal'], tip: 'Tərkibində yalnız süd və turş mədəniyyət olmalıdır — duz və "E" əlavəsi olmasın.' },
      { name: 'Toyuq qaraciyəri', kcal: 137, protein: 20, carbs: 4, fat: 4.5, tags: ['Dəmir', 'Zülal'], tip: 'Həftədə 1–2 dəfə A vitamini və dəmir üçün — çox olmasın.' },
    ],
  },
  {
    id: 'terevez',
    name: 'Tərəvəz & meyvə zalı',
    where: 'Girişə yaxın açıq köşklər',
    desc: 'Lif, vitamin və su mənbəyi. Gündə 400–500 q tərəvəz-meyvə hədəfidir — rəng nə qədər müxtəlif, mikroelementlər o qədər geniş.',
    products: [
      { name: 'Brokkoli', kcal: 34, protein: 2.8, carbs: 7, fat: 0.4, tags: ['Arıqlama', 'Lif'], tip: 'Çiçəkləri tünd yaşıl və sıx olsun — sararmış ləçəklər köhnədir.' },
      { name: 'İspanaq', kcal: 23, protein: 2.9, carbs: 3.6, fat: 0.4, tags: ['Dəmir', 'Lif'], tip: 'Yarpaqları qırılmamış, sapı sıx — yıxılmış yarpaqlar tez solur.' },
      { name: 'Pomidor', kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2, tags: ['Arıqlama'], tip: 'Ağır və möhkəm — yumşaq olanı dərhal yemək lazımdır.' },
      { name: 'Xiyar', kcal: 15, protein: 0.7, carbs: 3.6, fat: 0.1, tags: ['Arıqlama', 'Su'], tip: 'Sərt və qabığı tünd — yumşaq xiyar suyunu itirib.' },
      { name: 'Alma', kcal: 52, protein: 0.3, carbs: 14, fat: 0.2, tags: ['Lif', 'Snach'], tip: 'Qabığı tünd qırmızı/yaxımtılı — antioksidant qabığda çoxdur.' },
      { name: 'Gilas', kcal: 50, protein: 1, carbs: 12, fat: 0.3, tags: ['Antioksidant'], tip: 'Sapı yaşıl və möhkəm — sapdan asılıb tərpənirsə təzədir.' },
      { name: 'Avokado', kcal: 160, protein: 2, carbs: 9, fat: 15, tags: ['Sağlam yağ'], tip: 'Yüngül sıxılanda azca yumşalırsa yetib. Sərt olanı 2–3 gün gözlə.' },
      { name: 'Batat', kcal: 86, protein: 1.6, carbs: 20, fat: 0.1, tags: ['Kütlə', 'Karbo'], tip: 'Orta boy seç — çox böyükləri lifli və quru olur.' },
      { name: 'Yaban mersini', kcal: 57, protein: 0.7, carbs: 14, fat: 0.3, tags: ['Antioksidant'], tip: 'Kubokda təmiz, ləkəsiz — sıxılmış gilələr tez kiflənir.' },
    ],
  },
  {
    id: 'taxil',
    name: 'Taxıl & paxlalı zal',
    where: 'Quru məhsulların ortası — çuval/kasa rəfləri',
    desc: 'Yavaş karbohidratlar və bitki zülalı. Paxlalılar (mərcimək, noxud) ət yeməyənlər üçün ən güclü zülal mənbəyidir.',
    products: [
      { name: 'Yulaf ləpəsi', kcal: 389, protein: 17, carbs: 66, fat: 7, tags: ['Səhər', 'Lif'], tip: 'Bütün dənli (whole grain) seç — "sürətli bişən" incə üyüdülmüş olur, lif azalır.' },
      { name: 'Qarabaşaq', kcal: 343, protein: 13, carbs: 72, fat: 3.4, tags: ['Zülal', 'Lif'], tip: 'Tünd qabıqlı ərinti — açıq rəngli təmizlənmiş çeşidi lifini itirir.' },
      { name: 'Kinoa', kcal: 368, protein: 14, carbs: 64, fat: 6, tags: ['Zülal', 'Vegan'], tip: 'Bişirməzdən əvvəl duru su ilə yaxalamaq acı qabığı gedir.' },
      { name: 'Qırmızı mərcimək', kcal: 340, protein: 24, carbs: 60, fat: 1.1, tags: ['Zülal', 'Vegan'], tip: 'Vaxtı keçmiş mərcimək suyu hopmur — 12 aydan köhnə olmasın.' },
      { name: 'Noxud', kcal: 364, protein: 19, carbs: 61, fat: 6, tags: ['Zülal', 'Vegan'], tip: 'Dənələr eyni ölçüdə və bütün — yarımbölünmüş dənələr köhnədir.' },
      { name: 'Bulğur', kcal: 342, protein: 12, carbs: 76, fat: 1.3, tags: ['Lif', 'Karbo'], tip: 'İri ərinti (pilavlık) lif baxımından incədən yaxşıdır.' },
      { name: 'Ağ düyü', kcal: 360, protein: 7, carbs: 79, fat: 0.9, tags: ['Karbo'], tip: 'Bişdikdə dənə-dənə ayrılan sortları (basmati) seç.' },
    ],
  },
  {
    id: 'sud',
    name: 'Süd məhsulları zalı',
    where: 'Arxa divarın soyuducu rəfləri',
    desc: 'Kalsium, probiotik və "gecə zülalı" (kazein). Qatıq-kefir qrupu bağırsaq mikroflorasını da dəstəkləyir.',
    products: [
      { name: 'Yunan qatığı (2%)', kcal: 73, protein: 10, carbs: 3.6, fat: 2, tags: ['Zülal', 'Probiotik'], tip: 'Tərkibdə yalnız süd və mədəniyyət — nişasta/jele əlavəsi olmasın.' },
      { name: 'Kefir (2.5%)', kcal: 50, protein: 3, carbs: 4, fat: 2.5, tags: ['Probiotik'], tip: 'Şüşədə olan daha canlı olur — plastikdə mədəniyyət tez ölür.' },
      { name: 'Ayran', kcal: 38, protein: 2.8, carbs: 4, fat: 1.5, tags: ['Probiotik', 'Yay'], tip: 'Duzsuz və ya az duzlu — özün duz əlavə edə bilərsən.' },
      { name: 'Çeçil pendir', kcal: 240, protein: 18, carbs: 2, fat: 18, tags: ['Kalsium', 'Snach'], tip: 'Şor su içində olanı təzə saxlanır — vakuumda olandan yaxşı.' },
      { name: 'Feta tipli pendir', kcal: 264, protein: 14, carbs: 4, fat: 21, tags: ['Kalsium', 'Salat'], tip: 'Ağ, çənbər iyli — kəskin "kübə" iyi qoruyucu çoxluğunu xəbər verir.' },
      { name: 'Mozzarella', kcal: 280, protein: 22, carbs: 2.2, fat: 21, tags: ['Kalsium', 'Zülal'], tip: 'Suda olanı turşuluğu aşağı — pendirin öz şirəsində saxlanmalıdır.' },
      { name: 'Süd (2.5%)', kcal: 52, protein: 2.9, carbs: 4.7, fat: 2.5, tags: ['Kalsium'], tip: 'Pastorize və soyuducuda — UHT (uzun ömürlü) olsa da açdıqdan sonra 3 gün.' },
      { name: 'Soya südü', kcal: 43, protein: 3.3, carbs: 7, fat: 1.8, tags: ['Vegan'], tip: 'Şəkər əlavə olunmamış — "yumsaq" növlərində adətən 6–8 q şəkər var.' },
    ],
  },
  {
    id: 'yag-qoz',
    name: 'Yağ & qoz-fındıq zalı',
    where: 'Quru rəflərin üst hissəsi — şüşə qablar',
    desc: 'Sağlam yağlar doymuşluğu saxlayır, vitaminləri həll edir. Porsiya kiçikdir: bir ovuc (25–30 q) kifayətdir.',
    products: [
      { name: 'Zeytun yağı', kcal: 884, protein: 0, carbs: 0, fat: 100, tags: ['Sağlam yağ'], tip: 'Soyuq sıxım (extra virgin) — salatlara; bişirmək üçün təmiz (refined) olur.' },
      { name: 'Qoz', kcal: 654, protein: 15, carbs: 14, fat: 65, tags: ['Omega-3', 'Kütlə'], tip: 'Qabığında olanı götür — qabığı açıq fındıq işıqda yağını itirir.' },
      { name: 'Badam', kcal: 579, protein: 21, carbs: 22, fat: 50, tags: ['Zülal', 'Snach'], tip: 'Şirsiz qızardılmış — "duzlu/bal sirkəli" növlərində şəkər var.' },
      { name: 'Fındıq', kcal: 628, protein: 15, carbs: 17, fat: 61, tags: ['E vitamini'], tip: 'Ağır və səs çıxaran — yumşaq fındıq köhnədir.' },
      { name: 'Kətan toxumu', kcal: 534, protein: 18, carbs: 29, fat: 42, tags: ['Omega-3', 'Lif'], tip: 'Üyüdüb yemək lazımdır — bütöv toxum mədədə həll olmur.' },
      { name: 'Balqabaq tumu', kcal: 559, protein: 30, carbs: 11, fat: 49, tags: ['Maqniyum', 'Zülal'], tip: 'Büzdönü olmayan çiy tumu — bişirilmişi magneziyi azaldır.' },
      { name: 'Araxis yağı', kcal: 588, protein: 25, carbs: 20, fat: 50, tags: ['Kütlə'], tip: 'Tərkibi 100% araxis olmalıdır — palma yağı/tərkibi "qarışıq" yazısından qaç.' },
    ],
  },
  {
    id: 'ickiler',
    name: 'İçkilər zalı',
    where: 'Ən arxa divar — soyuducu və rəf blokları',
    desc: 'Ən tez unudulan kaloriya mənbəyi. Şəkərsiz içkilər sərfəlidir — bir litr şirli içki ~400 kkal, bu 40 dəqiqə qaçış deməkdir.',
    products: [
      { name: 'Təmiz su', kcal: 0, protein: 0, carbs: 0, fat: 0, tags: ['Metabolizm'], tip: 'Gündə ~30 ml / kq çəki — məşq günü +500–750 ml.' },
      { name: 'Yaşıl çay', kcal: 1, protein: 0, carbs: 0, fat: 0, tags: ['Antioksidant'], tip: '80–85°C suda dəmlənir — qaynar su acı edir.' },
      { name: 'Qara qəhvə', kcal: 2, protein: 0.3, carbs: 0, fat: 0, tags: ['Enerji'], tip: 'Məşqdən 30–40 dəq əvvəl — kofein yağ oksidləşməsini sürətləndirir.' },
      { name: 'Bitki çayı (melissa)', kcal: 1, protein: 0, carbs: 0, fat: 0, tags: ['Sakitləşdirici'], tip: 'Axşam yatmazdan 1 saat əvvəl — dəmləmə 5 dəqiqədən çox olmasın.' },
      { name: 'Təzə sıqılmış portağal', kcal: 45, protein: 0.9, carbs: 11, fat: 0.2, tags: ['C vitamini'], tip: 'Sıxıldıqdan 20 dəqiqə içində — vitamini havada itirir.' },
      { name: 'Koko suyu', kcal: 19, protein: 0.7, carbs: 3, fat: 0.2, tags: ['Elektrolit'], tip: 'Tərkibdə yalnız coco suyu — konsentrat/qatılıq əlavəsi olmasın.' },
      { name: 'Protein kokteyl (izolyat)', kcal: 120, protein: 25, carbs: 2, fat: 1, tags: ['Zülal', 'İdman'], tip: 'Məşq sonrası ilk 30 dəqiqə — suyunun 250–300 ml sadə su ilə.' },
    ],
  },
]

/** Məhsul zallarında axtarış üçün bütün məqsəd teqləri */
export const HALL_GOALS = ['Arıqlama', 'Kütlə', 'Zülal', 'Vegan', 'Karbo', 'Lif'] as const

// ---------- Dietoloqlar ----------

export interface Dietitian {
  id: string
  photo: string
  exp: string
  name: string
  role: string
  price: number
  rating: number
  tags: string[]
  about: string
  methods: string[]
  social?: PsixoloqSocial
}

export const DIETITIANS: Dietitian[] = [
  {
    id: 'nurlan',
    photo: '/images/dietoloqlar/nurlan.jpg',
    name: 'Nurlan Həsənli',
    role: 'Arıqlama üzrə dietoloq',
    tags: ['Arıqlama', 'Defisit', 'Menyu'],
    exp: '9 il təcrübə',
    price: 45,
    rating: 4.9,
    about: 'Kaloriya defisitini ac qalmadan qurur — sevdiyin yeməklərlə davamlı arıqlama sxemi hazırlayır.',
    methods: ['Defisit hesabı', 'Menyu dizaynı', 'Ölçü izləmə'],
    social: { instagram: 'https://instagram.com/nurlan.dietoloq', linkedin: 'https://linkedin.com/in/nurlan-hesenli-diet' },
  },
  {
    id: 'konul',
    photo: '/images/dietoloqlar/konul.jpg',
    name: 'Könül Məmmədova',
    role: 'Klinik dietoloq',
    tags: ['Klinik', 'Analizlər', 'Sağlamlıq'],
    exp: '12 il təcrübə',
    price: 55,
    rating: 4.8,
    about: 'Tibbi göstəricilərə (şəkər, xolesterin, dəmir) əsaslanan fərdi qidalanma sxemləri qurur.',
    methods: ['Lab analizi', 'Şəfa menyusu', 'Mikroelementlər'],
    social: { instagram: 'https://instagram.com/konul.klinik.diet', linkedin: 'https://linkedin.com/in/konul-memmedova-klinik' },
  },
  {
    id: 'sabina',
    photo: '/images/dietoloqlar/sabina.jpg',
    name: 'Səbinə Rəhimova',
    role: 'İdman qidalanması',
    tags: ['İdman', 'Zülal', 'Bərpa'],
    exp: '7 il təcrübə',
    price: 50,
    rating: 4.9,
    about: 'Məşq rejiminə uyğun zülal-karbonhidrat balansı: məşq öncəsi/sonrası yeməklər və bərpa pəncərəsi.',
    methods: ['Makro hesabı', 'Yarış hazırlığı', 'Bərpa sxemi'],
    social: { instagram: 'https://instagram.com/sabina.sport.nutrition', youtube: 'https://youtube.com/@SabinaSportQidalanma' },
  },
  {
    id: 'emin',
    photo: '/images/dietoloqlar/emin.jpg',
    name: 'Emin Quliyev',
    role: 'Kütlə və güc qidalanması',
    tags: ['Kütlə', 'Güc', 'Kaloriya'],
    exp: '8 il təcrübə',
    price: 48,
    rating: 4.7,
    about: 'Çəki artırma mərhələsində "təmiz kaloriya" qurur — yağ nisbəti artmadan kütlə toplama.',
    methods: ['Kaloriya profili', 'Surplus sxemi', 'Protein norması'],
    social: { instagram: 'https://instagram.com/emin.mass.nutrition', youtube: 'https://youtube.com/@EminQuliyevNutrition' },
  },
  {
    id: 'ayten',
    photo: '/images/dietoloqlar/ayten.jpg',
    name: 'Aytən Əsgərova',
    role: 'Bədən təhlili · yağ/kas nisbəti',
    tags: ['Bədən təhlili', 'Ölçü', 'Hesabat'],
    exp: '6 il təcrübə',
    price: 42,
    rating: 4.8,
    about: 'Lentə və kaliper ilə yağ-kas nisbətini ölçür, rəqəmləri aydın dillə şərh edir — növbəti addımı birlikdə seçirsiniz.',
    methods: ['Kaliperometriya', 'Hesabat', 'Hədəf qoyma'],
    social: { instagram: 'https://instagram.com/ayten.bedentahlili', tiktok: 'https://tiktok.com/@ayten.bedentahlili' },
  },
  {
    id: 'revan',
    photo: '/images/dietoloqlar/revan.jpg',
    name: 'Rəvan Cabbarlı',
    role: 'Sağlam qidalanma vərdişləri',
    tags: ['Vərdiş', 'Ailə', 'Sadə menyu'],
    exp: '5 il təcrübə',
    price: 38,
    rating: 4.7,
    about: 'Mürəkkəb diet yox — sadə, ailəvi yeməklərlə vərdiş dəyişikliyi: kiçik addım, böyük nəticə.',
    methods: ['Vərdiş addımları', 'Ailə menyusu', 'Sadə əvəzetmə'],
    social: { instagram: 'https://instagram.com/revan.saglamvedis', tiktok: 'https://tiktok.com/@revan.saglamvedis' },
  },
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
  photo: string
  name: string
  role: string
  tags: string[]
  exp: string
  price: number
  rating: number
  about: string
  methods: string[]
  social?: PsixoloqSocial
}

export const PSIXOLOQLAR: Psixoloq[] = [
  {
    id: 'aysu',
    photo: '/images/psixoloqlar/aysu.jpg',
    name: 'Aysu Əliyeva',
    role: 'Kliniki psixoloq',
    tags: ['Anksiyete', 'Panik atalar', 'Stress'],
    exp: '9 il təcrübə',
    price: 50,
    rating: 4.9,
    about: 'Narahatlıq, panik atalar və xroniki stress üzrə qısa müddətli effektiv sxemlər qurur.',
    methods: ['KDT', 'Metəqliq şüur', 'Nəfəs terapiyası'],
    social: { instagram: 'https://instagram.com/dr.aysu.eliyeva', linkedin: 'https://linkedin.com/in/aysu-eliyeva-psixolog' },
  },
  {
    id: 'resad',
    photo: '/images/psixoloqlar/resad.jpg',
    name: 'Rəşad Əhmədov',
    role: 'İdman psixoloqu',
    tags: ['Motivasiya', 'Yarışma', 'Məşq disiplini'],
    exp: '11 il təcrübə',
    price: 55,
    rating: 4.8,
    about: 'İdmançılarla işləyir: məqsəd qoyma, yarış öncəsi gərginlik və məşq rejiminin saxlanması.',
    methods: ['Məqsəd mxanikası', 'Vizualizasiya', 'Özünütənzimləmə'],
    social: { instagram: 'https://instagram.com/resad.sportpsych', youtube: 'https://youtube.com/@ResadSportPsixologiya' },
  },
  {
    id: 'leyla',
    photo: '/images/psixoloqlar/leyla.jpg',
    name: 'Ləyla Hüseynova',
    role: 'KDT terapevti',
    tags: ['Depressiya', 'Obsesiv fikirlər', 'Özünü tənqid'],
    exp: '7 il təcrübə',
    price: 45,
    rating: 4.9,
    about: 'Koqnitiv-davranış terapiyası ilə fikir vərdişlərini addım-addım yenidən qurur.',
    methods: ['KDT', 'Fikir jurnalı', 'Davranış eksperimentləri'],
    social: { instagram: 'https://instagram.com/leyla.kdt.terapiya', linkedin: 'https://linkedin.com/in/leyla-huseynova-kdt' },
  },
  {
    id: 'tural',
    photo: '/images/psixoloqlar/tural.jpg',
    name: 'Tural Nağıyev',
    role: 'Ailə və münasibət terapevti',
    tags: ['Münasibətlər', 'Ailə', 'Ünsiyyət'],
    exp: '10 il təcrübə',
    price: 48,
    rating: 4.7,
    about: 'Cütlük və ailə seanslarında ünsiyyət bloklarını açır, "sakit dialoq" sxemi qurur.',
    methods: ['Emosional fokuslu terapiya', 'Sistemli yanaşma'],
    social: { instagram: 'https://instagram.com/tural.aile.terapiya', tiktok: 'https://tiktok.com/@tural.aile.terapiya' },
  },
  {
    id: 'nermin',
    photo: '/images/psixoloqlar/nermin.jpg',
    name: 'Nərmin Soltanova',
    role: 'Stress menecmenti mütəxəssisi',
    tags: ['Burnout', 'Yuxu', 'Stress'],
    exp: '6 il təcrübə',
    price: 40,
    rating: 4.8,
    about: 'Yandırılma sindromu və yuxu pozğunluqları: bərpa planı, sərhədlər, yuxu gigiyenası.',
    methods: ['Yuxu gigiyenası', 'Bərpa planı', 'Relaksasiya'],
    social: { instagram: 'https://instagram.com/nermin.stressfree', tiktok: 'https://tiktok.com/@nermin.soltanova' },
  },
  {
    id: 'elshad',
    photo: '/images/psixoloqlar/elshad.jpg',
    name: 'Elşad Kərimli',
    role: 'NLP və motivasiya praktiki',
    tags: ['Motivasiya', 'Vərdişlər', 'Hədəflər'],
    exp: '8 il təcrübə',
    price: 42,
    rating: 4.6,
    about: 'Vərdiş döngələrini və hədəf sxemlərini qurur — kiçik addımlarla böyük dəyişiklik.',
    methods: ['NLP', 'Vərdiş dizaynı', 'Mentorluq'],
    social: { instagram: 'https://instagram.com/elshad.kerimli.nlp', youtube: 'https://youtube.com/@ElshadKerimli' },
  },
  {
    id: 'gunel',
    photo: '/images/psixoloqlar/gunel.jpg',
    name: 'Günel Məmmədova',
    role: 'Uşaq və yeniyetmə psixoloqu',
    tags: ['Uşaq', 'Yeniyetmə', 'Dinləmə'],
    exp: '5 il təcrübə',
    price: 38,
    rating: 4.7,
    about: 'Uşaqlarda özgüvən, şagvigasiya və emosional tənzimləmə üzrə oyunla terapiya.',
    methods: ['Oyun terapiyası', 'Emosional tənzimləmə'],
    social: { instagram: 'https://instagram.com/gunel.psych.kids', web: 'https://gunel-psi.az' },
  },
  {
    id: 'kamran',
    photo: '/images/psixoloqlar/kamran.jpg',
    name: 'Kamran Yusifov',
    role: 'Travma terapiyası (EMDR)',
    tags: ['Travma', 'Qorxular', 'Bərpa'],
    exp: '12 il təcrübə',
    price: 60,
    rating: 5.0,
    about: 'EMDR ilə travmatik xatirələrin emalı — təhlükəsiz, addım-addım bərpa prosesi.',
    methods: ['EMDR', 'Təhlükəsizlik texnikaları'],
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

/** Meditasiya seansları — istiqamətlənmiş sessiyalar (PDF: Meditasyon palitrası) */
export interface Meditation {
  id: string
  title: string
  cat: 'Sakit' | 'Diqqət' | 'Özünəşəfq' | 'Gərginlik' | 'Yuxu'
  dur: string
  desc: string
  steps: { text: string; sec: number }[]
}

export const MEDITATIONS: Meditation[] = [
  {
    id: 'derin-sakitliq',
    title: 'Dərin sakitlik',
    cat: 'Sakit',
    dur: '5 dəq',
    desc: 'Nəfəsə qayıdaraq zehini sakitləşdirən qısa giriş meditasiyası.',
    steps: [
      { text: 'Rahat otur, gözlərini yum. Çiyinləri yumşalt, əlləri dizlərinə qoy.', sec: 30 },
      { text: 'Nəfəsini izlə — dəyişməyə çalışmadan, sadəcə axışına bax.', sec: 60 },
      { text: 'Hər nəfəsverdikdə çiyinlərin bir az daha yumşaldığını fərq et.', sec: 60 },
      { text: 'Fikirlər gəlirsə icazə ver — onları bulud kimi ötüb burax.', sec: 60 },
      { text: 'Diqqəti yenidən nəfəsə qaytar. Nəfəs — sənin lövbərin.', sec: 60 },
      { text: 'Sakitliyi hiss et. Bu sakin səninlə qalır — yavaşca gözlərini aç.', sec: 30 },
    ],
  },
  {
    id: 'zehin-tarazligi',
    title: 'Zehin tarazlığı',
    cat: 'Diqqət',
    dur: '7 dəq',
    desc: 'Emosiya və məntiq arasındakı tarazlığı tapmaq üçün diqqət məşqi.',
    steps: [
      { text: 'Düz otur, nəfəsi normallaşdır. Bu sessiya zehin iki tərəfini tarazlaşdırır.', sec: 40 },
      { text: 'Fikirlərin səsini dinlə — hansı hissə danışır? Nə deyir?', sec: 70 },
      { text: 'İndi hisslərinə bax — bədəndə hara yığılıb? Adlandır: qorxu, qəzəb, sevgi...', sec: 70 },
      { text: 'Hər iki səsə eyni məsafədə bax — heç birini itələmə.', sec: 70 },
      { text: 'Aralarında tarazlıq nöqtəsi var — orada dayan.', sec: 80 },
      { text: 'Bu tarazlıq gündəlik həyatda da səni daşıyır. Yavaşca qayıt.', sec: 40 },
    ],
  },
  {
    id: 'xos-merhemet',
    title: 'Xoş mərhəmət',
    cat: 'Özünəşəfq',
    dur: '6 dəq',
    desc: 'Özünə şəfqət və qəbul — daxili tənqidçini yumşaldan seans.',
    steps: [
      { text: 'Əlini ürəyinə qoy. Nəfəsin istədiyi ritmdə axmasına icazə ver.', sec: 40 },
      { text: 'Özünə de: "Bu an çətin ola bilər — bu insani bir haldır."', sec: 60 },
      { text: 'Səhv etdiyin anı xatırla və ona yuxarıdan bax: öyrənən insana baxışla.', sec: 80 },
      { text: 'Özünə elə danış ki, əziz bir dostuna danışardın.', sec: 70 },
      { text: 'Bir əminlik cümləsi seç: "Mən kifayət qədər yaxşıyam."', sec: 60 },
      { text: 'Bu mərhəməti gün boyu daşı. Gözlərini yumub aç.', sec: 40 },
    ],
  },
  {
    id: 'gerginlikden-azadliq',
    title: 'Gərginlikdən azadlıq',
    cat: 'Gərginlik',
    dur: '8 dəq',
    desc: 'Bədəndə yığılmış gərginliyi tədricən buraxma seansı.',
    steps: [
      { text: 'Uzan və ya otur. Bədənin hansı hissəsi daha sıx? Ora bax.', sec: 45 },
      { text: 'Həmin yerə nəfəs göndər — hər nəfəs alışında oraya yer aç.', sec: 75 },
      { text: 'Gərginliyi rənglə təsəvvür et. Rəng getdikcə ağarır.', sec: 75 },
      { text: 'Vurğu dəyiş: "Burax... burax..." — hər nəfəsverişdə bir az azadır.', sec: 90 },
      { text: 'Bədən daha yüngüldür. Bu yüngüllüyü bir dəqiqə qoru.', sec: 60 },
      { text: 'Qalıb yavaşca oyan — gərginlik yox, sakit qalıb.', sec: 30 },
    ],
  },
  {
    id: 'beden-skani',
    title: 'Bədən skanı meditasiyası',
    cat: 'Sakit',
    dur: '10 dəq',
    desc: 'Başdan ayağa diqqət yolculuğu — dərin gevşəmə və aydınlıq.',
    steps: [
      { text: 'Gözlərini yum, üç dərin nəfəs al. Bədəni bir bütün kimi hiss et.', sec: 45 },
      { text: 'Diqqəti təpəyə apar — dərininə, saçın ucuna qədər.', sec: 75 },
      { text: 'Üzə gəz: alın, göz ətrafı, çənə. Hər nöqtədə yumşalma.', sec: 90 },
      { text: 'Çiyinlərdən qollara — ağırlıq dirsəklərdən barmaqlara axır.', sec: 90 },
      { text: 'Döş qəfəsi, qarın — nəfəslə birlikdə qalxıb-enir.', sec: 90 },
      { text: 'Beli, çanağı, qıçları gəz — hər hissə "mən burayıram" deyir.', sec: 90 },
      { text: 'Ayaqlara, barmaqlara çat. Bədən bütöv — bir yumşaq kütlə.', sec: 60 },
      { text: 'Bir neçə dəqiqə bu bütövlükdə qal, sonra yavaşca qayıt.', sec: 60 },
    ],
  },
  {
    id: 'uyqu-meditasiyasi',
    title: 'Uyquya keçid',
    cat: 'Yuxu',
    dur: '12 dəq',
    desc: 'Gecə yuxusuna yumşaq eniş — ağlın səsini dincəldir.',
    steps: [
      { text: 'Yataqda uzan, işığı söndür. Nəfəs öz sürətinə düşsün.', sec: 60 },
      { text: 'Günün hadisələrini yuxarıdan izlə — film kimi, qərar vermədən.', sec: 120 },
      { text: 'Hər tamamlanmamış işi təsəvvüründə bir qutuya qoy, sabaha qoy.', sec: 120 },
      { text: 'Bədəni çəkidən azad et — yatak onu daşıyır, sənə ehtiyac yoxdur.', sec: 120 },
      { text: 'Nəfəs saymağa başla: 4 gəlir, 4 gedir. Say qarışırsa yenidən 1-dən.', sec: 150 },
      { text: 'Səs-küy azalır, qaranlıq yumşaqdır. Yuxu özü gəlir — onu gözləmə.', sec: 120 },
      { text: 'Artıq dinclik içindəsən...', sec: 120 },
    ],
  },
  {
    id: 'diqqet-ocagi',
    title: 'Diqqət ocağı',
    cat: 'Diqqət',
    dur: '5 dəq',
    desc: 'Diqqəti bir nöqtəyə toplayan — konsentrasiya üçün qısa məşq.',
    steps: [
      { text: 'Otur, nəfəsi 3 dəfə dərinləşdir. Diqqət ocaqlarına hazır ol.', sec: 30 },
      { text: 'Bir obyekt seç — nəfəs, səs və ya gözlərin qarşısındakı nöqtə.', sec: 45 },
      { text: 'Diqqəti orada saxla. Yayındıqda — məhəbbətlə geri gətir.', sec: 90 },
      { text: 'Hər yayılma geri dönüşdür — özünü tənqid etmə.', sec: 60 },
      { text: 'Diqqət kəskinləşir: dar, aydın, sabit. Bu hissi tanı.', sec: 60 },
      { text: 'Günün istənilən anında bu ocağı yenidən aça bilərsən.', sec: 30 },
    ],
  },
  {
    id: 'qezebi-burax',
    title: 'Qəzəbi burax',
    cat: 'Gərginlik',
    dur: '6 dəq',
    desc: 'Qəzəbin enerjisini zərərsiz formada buraxma texnikası.',
    steps: [
      { text: 'Qəzəbin harada olduğunu tap — ümümulikdə döş, çənə, əllər.', sec: 40 },
      { text: 'Onu hiss etməkdən qorxma: qəzəb enerjidir, yalnız yön axtarır.', sec: 60 },
      { text: 'Nəfəslə həmin yerə "istağa" ver — soyuma hissi.', sec: 75 },
      { text: 'Qəzəbin arxasındakı ehtiyacı soruş: hörmət? sərhəd? ədalət?', sec: 80 },
      { text: 'Bu ehtiyacı sözlə: "Mən bunu qoruyuram" — qəzəb yumşayır.', sec: 60 },
      { text: 'Qalan enerjini bir sağlam addıma yönəlt — gəzinti, yazı, hərəkət.', sec: 45 },
    ],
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


// ============================================================
// SRS Jurnalı — Biznes Modeli (satış, fikir, reklam)
// ============================================================

/** Biznes modeli lövhəsi — 9 bloklu kanvas */
export interface BiznesCanvasBlock {
  id: string
  title: string
  items: string[]
}

export const BIZNES_CANVAS: BiznesCanvasBlock[] = [
  {
    id: 'deyer-teklifi',
    title: 'Dəyər təklifi',
    items: [
      'İdman, qidalanma və psixologiya — bir platformada, bir abunəliklə',
      'Fərdi planlar: həftəlik məşq, menyular, meditasiya və seanslar',
      'Azərbaycan dilində, yerli mütəxəssislər və yerli məhsul kataloqu',
    ],
  },
  {
    id: 'musteri',
    title: 'Müştəri seqmentləri',
    items: [
      '18–35 yaş idmanla məşğul olanlar (əsas kütlə)',
      'Arıqlama və ya kütlə toplama hədəfi olanlar',
      'Stres, yuxu və motivasiya problemini həll etmək istəyənlər',
      'Sağlam həyat tərzinə yeni başlayanlar ("sıfırdan başlayanlar")',
    ],
  },
  {
    id: 'gelir',
    title: 'Gəlir axınları',
    items: [
      'Abunəlik: Tələbə 9.90 ₼ · Pro 19.90 ₼ · Plus 34.90 ₼ (aylıq)',
      'Psixoloq və dietoloq seanslarının komissiyası (±15%)',
      'Tərəfdaş mağazaların affiliate satışları',
      'Korporativ paketlər (ofis sağlamlıq proqramları)',
    ],
  },
  {
    id: 'kanallar',
    title: 'Kanallar',
    items: [
      'Instagram və TikTok — qısa video məzmun',
      'YouTube — tam məşq və resept videoları',
      'WhatsApp/Telegram icmaları — birbaşa satış',
      'Tərəfdaş idman zalları və kafelər',
    ],
  },
  {
    id: 'munasibet',
    title: 'Müştəri münasibətləri',
    items: [
      'Şəxsi köməkçi + AI məsləhətçisi 7/24',
      'Həftəlik e-poçt hesabatı: nə yeyildi, nə tamamlandı',
      'İcma: oxu dairələri, müzakirələr, uğur hekayələri',
    ],
  },
  {
    id: 'resurslar',
    title: 'Açarı resursları',
    items: [
      'Mütəxəssis şəbəkəsi (psixoloq, dietoloq, təlimçi)',
      'Məzmun bazası: 200+ məşq, 100+ resept, 40+ meditasiya',
      'Platforma: sayt, tətbiq, AI köməkçi',
      'Brend: PreLife adı, dizayn dili, icma',
    ],
  },
  {
    id: 'fealiyyet',
    title: 'Əsas fəaliyyətlər',
    items: [
      'Plan və menyuların hazırlanması və yenilənməsi',
      'Mütəxəssislərin seçimi, təlimi və keyfiyyət nəzarəti',
      'Məzmun istehsalı (video, məqalə, sosial post)',
      'Abunə təcrübəsinin ölçülməsi və təkmilləşdirilməsi',
    ],
  },
  {
    id: 'terefdasslar',
    title: 'Tərəfdaşlar',
    items: [
      'Psixoloq və dietoloq praktikaları',
      'İdman zalları və studiyalar',
      'Sağlam qida mağazaları və brendlər',
      'Sosial media təsir edənləri (influencerlər)',
    ],
  },
  {
    id: 'xerc',
    title: 'Xərc strukturu',
    items: [
      'Mütəxəssis ödənişləri və komissiyalar',
      'Məzmun istehsalı və server xərcləri',
      'Reklam büdcəsi (sosial media + influencer)',
      'Platformanın texniki dəstəyi və inkişafı',
    ],
  },
]

/** Fikir hardan çıxıb — ideyanın mənbələri və doğuş hekayəsi */
export const FIKIR_HEKAYESI = {
  basliq: 'Fikir hardan çıxıb?',
  hekaye: [
    'PreLife ideyası sadə bir müşahidədən doğdu: Bakıda idmanla məşğul olan minlərlə insan məşq edir, amma nə yemək, nə psixologiya, nə də bərpa haqqında məlumata sahibdir. Hər kəs 3 fərqli yerdə — məşq üçün zalda, menyu üçün dietoloqda, motivasiya üçün psixoloqda çapılır.',
    'İkinci mənbə — şəxsi təcrübə: özüm 2 il çəki problеmini yaşadım, 5 fərqli proqramı sınadım. Hər proqramın yalnız bir hissəsi işləyirdi. Fərq etdim ki, problem hissələrdə yox, birlikdə yox — hərəkət + qidalanma + zehin bir sistemdə olanda nəticə 3 dəfə davamlı olur.',
    'Üçüncü mənbə — bazar boşluğu: xarici proqramlar (Freeletics, MyFitnessPal, Headspace) Azərbaycan dilində, yerli məhsullarla və yerli mütəxəssislərlə işləmir. "Klon yox, öz platformamız" prinsipi ilə PreLife doğuldu: lokal dil, lokal qiymət, lokal mütəxəssis.',
  ],
  menbeler: [
    { title: 'Şəxsi təcrübə', text: '2 il sınaq, 5 proqram, öz bədənimdə görünən nəticə — ən etibarlı istehsal laboratoriyası.' },
    { title: 'İstifadəçi söhbətləri', text: 'zalda, kafedə 40+ insanla danışıq: hamının şikayəti eyni — "məşq var, plan yox, dəstək yox".' },
    { title: 'Bazar boşluğu', text: 'Xarici tətbiqlər dil və lokal məhsulları dəstəkləmir; yerli bazar boşdur.' },
    { title: 'Psixologiya ədəbiyyatı', text: 'Vərdiş elmi (Atomic Habits, Duhigg) — dəyişikliyin 3 addışda deyil, sistemdə olduğunu göstərdi.' },
    { title: 'Mentor tövsiyəsi', text: 'SRS məsləhət sessiyaları: "bir platforma — üç sahə" modeli ilk dəfə burada təsdiqləndi.' },
    { title: 'Rəqəmsal trend', text: 'Sağlamlıq tətbiqlərinin böyüməsi + lokal məzmun aclığı — zamanın tələbi.' },
  ],
}

/** Satış jurnalı — başlanğıc (demo) qeydlər */
export interface SrsSale {
  id: string
  date: string // yyyy-mm-dd
  product: string
  customer: string
  amount: number // ₼
  channel: string
  status: 'ödənilib' | 'gözləyir'
  note?: string
}

export const SATIS_SEED: SrsSale[] = [
  { id: 's1', date: '2026-01-12', product: 'Pro abunəlik (3 ay)', customer: 'Elnur K.', amount: 54.9, channel: 'Instagram', status: 'ödənilib', note: 'Yeni il kampaniyası' },
  { id: 's2', date: '2026-01-18', product: 'Plus abunəlik (aylıq)', customer: 'Aysel M.', amount: 34.9, channel: 'Tərəfdaş zal', status: 'ödənilib' },
  { id: 's3', date: '2026-01-25', product: 'Psixoloq seansı komissiyası', customer: 'Seans #482', amount: 7.5, channel: 'Platforma', status: 'ödənilib' },
  { id: 's4', date: '2026-02-04', product: 'Tələbə abunəliyi (aylıq)', customer: 'Tural S.', amount: 9.9, channel: 'Telegram', status: 'ödənilib', note: 'Tələbə endirimi' },
  { id: 's5', date: '2026-02-14', product: 'Sevgililər günü paketi', customer: 'Nurlan & Aytən', amount: 49.9, channel: 'Instagram', status: 'ödənilib', note: 'Cüt paketi — 2 profil' },
  { id: 's6', date: '2026-02-20', product: 'Korporativ paket (ofis, 10 nəfər)', customer: 'DLTech MMC', amount: 199.0, channel: 'Birbaşa satış', status: 'gözləyir', note: 'Sözleşmə imzalanır' },
  { id: 's7', date: '2026-03-02', product: 'Pro abunəlik (aylıq)', customer: 'Leyla H.', amount: 19.9, channel: 'Instagram', status: 'ödənilib' },
  { id: 's8', date: '2026-03-08', product: 'Qadınlar günü kampaniyası (Pro)', customer: '9 yeni abunə', amount: 139.0, channel: 'Kampaniya', status: 'ödənilib', note: 'Reels videosu — 42k baxış' },
]

/** Satış kanalları — forma seçimi üçün */
export const SATIS_KANALLARI = ['Instagram', 'TikTok', 'Telegram', 'WhatsApp', 'Birbaşa satış', 'Tərəfdaş zal', 'Kampaniya', 'Platforma', 'Digər'] as const

/** Reklam materialları — hazır mətnlər və kampaniya ideyaları */
export const REKLAM_SLOGANLARI = [
  'Bədən, boşqab və zehin — bir platformada.',
  'Məşq planın, menyun və motivasiyan — bir yerdə. PreLife.',
  'PreLife: 3 hədəf, 1 sistem, 1 abunəlik.',
  'Bu dəfə plan yarımçıq qalmayacaq.',
]

export const REKLAM_POSTLARI: { id: string; kanal: string; basliq: string; metn: string; hedef: string }[] = [
  {
    id: 'r1',
    kanal: 'Instagram Reels',
    basliq: '"3 ayda 12 kq" xəbərdarlıq hekayəsi',
    metn: 'Bu təsvir yox, hesabatdır: 3 ay, 12 kq, 0 ac günlər. PreLife planı gündə nə yeyəcəyini, hansı məşqi, hansı meditasiyanı edəcəyini deyir. Sən yalnız təqvimə bax. Keçid bio-da. #prelife #sağlamlıq #idman',
    hedef: 'Arıqlama hədəfi olan 18–35 yaş',
  },
  {
    id: 'r2',
    kanal: 'TikTok',
    basliq: '"Zal kazanı, amma mətbəxə kim baxır?"',
    metn: 'Məşq 30% — qalan 70% mətbəxdədir. PreLife market kataloqu ilə hansı rəfdən hansı məhsulu götürəcəyini, kaloriyasını, makrosunu bir yerdə göstərir. Zala getməmiş marketplace gəz. #prelife #qidalanma',
    hedef: 'İdmanla məşğul, qidalanma bilikləri zəif olanlar',
  },
  {
    id: 'r3',
    kanal: 'Instagram Carousel',
    basliq: '"Zehin də əzələkdir"',
    metn: 'Hər planın sonunda "davam etmək" var. PreLife psixoloqları, meditasiya sessiyaları və gündəlik jurnalı ilə motivasiya artıq şans yox, sistemdir. 14 günə bax: fərqi özün gör. #prelife #psixologiya #motivasiya',
    hedef: 'Stress və motivasiya problemi yaşayanlar',
  },
  {
    id: 'r4',
    kanal: 'WhatsApp/Telegram icması',
    basliq: '"Səhər 07:00 — planın səni axtarır"',
    metn: 'Hər səhər saatına uyğun pəncərə: bu saatda nə yeməli, hansı su dozası, hansı 5 dəqiqəlik nəfəs məşqi. Pro abunəlik 19.90 ₼ — ilk ay 50% endirim: PRELIFE50 kodu.',
    hedef: 'Mövcud auditoriya + isti leads',
  },
]

export const REKLAM_KAMPANIYALARI: { ad: string; kanal: string; byudce: string; hedef: string; vaziyyet: string }[] = [
  { ad: 'Yeni il "Yeni mən" kampaniyası', kanal: 'Instagram + TikTok', byudce: '400 ₼', hedef: '300 yeni abunə', vaziyyet: 'Yekunlaşdı — 214 abunə' },
  { ad: 'Sevgililər günü cüt paketi', kanal: 'Instagram Stories', byudce: '150 ₼', hedef: '60 cüt satış', vaziyyet: 'Yekunlaşdı — 41 cüt' },
  { ad: 'Qadınlar günü 8 Mart', kanal: 'Reels + influencer (2)', byudce: '250 ₼', hedef: '90 yeni abunə', vaziyyet: 'Yekunlaşdı — 93 abunə' },
  { ad: 'Yay bədəni — may kampaniyası', kanal: 'Instagram + TikTok + billboard', byudce: '600 ₼', hedef: '400 yeni abunə', vaziyyet: 'Planlaşdırılır' },
  { ad: 'Tələbə semestri endirimi', kanal: 'Telegram icmaları', byudce: '100 ₼', hedef: '150 tələbə', vaziyyet: 'Aktivdir' },
]
