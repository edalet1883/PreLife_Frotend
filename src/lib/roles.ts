// Rolların mərkəzi reyestri — "Öz İşim" yetkili sistemi.
//   • Hər kəs adi istifadəçi ("user") kimi qeydiyyatdan keçir.
//   • Yetkili rollarını YALNIZ baş admin verir və geri ala bilir.
//   • Hər yetkili rol saytdakı bir bölməyə uyğundur (demo hesablarla birlikdə).
// Yeni rol əlavə edəndə: buraya yaz + admin/users route-a əlavə et + seed.mjs.

export const STAFF_ROLES = [
  'psychologist', // Psixologiya bölməsi
  'dietoloq',     // Qidalanma bölməsi
  'salon',        // İdman bölməsi — spor salonu sahibi
  'satici',       // Market — məhsul satıcısı
  'librarian',    // Kitablar — yarım admin (kitabxana + kulub onayları)
  'mekan',        // Oxu məkanı sahibi
  'trainer',      // (köhnə) idman mütəxəssisi — uyğunluq üçün saxlanılıb
] as const
export type StaffRole = (typeof STAFF_ROLES)[number]

export const ROLE_LABEL: Record<string, string> = {
  user: 'İstifadəçi',
  psychologist: 'Psixoloq',
  dietoloq: 'Dietoloq',
  salon: 'Salon sahibi',
  satici: 'Satıcı',
  librarian: 'Yarım admin',
  mekan: 'Məkan sahibi',
  trainer: 'İdman mütəxəssisi',
  admin: 'Baş admin',
}

/** Hər yetkili rolunun cavabdeh olduğu sayt bölməsi. */
export const ROLE_SECTION: Record<string, string> = {
  psychologist: 'Psixologiya',
  dietoloq: 'Qidalanma',
  salon: 'İdman (spor salonu)',
  satici: 'Market (məhsul satışı)',
  librarian: 'Kitablar (kitabxana + oxu dairələri)',
  mekan: 'Oxu məkanları',
  trainer: 'İdman',
}

/** "Öz İşim" bölməsini görə bilən rollar (yetkililər + baş admin). */
export function isStaffRole(role?: string | null): boolean {
  if (!role) return false
  return role === 'admin' || (STAFF_ROLES as readonly string[]).includes(role)
}

/** Öz məhsulunu satma hüququ olan rollar (bölmə 5: satıcı + salon sahibi + admin). */
export const SELLER_ROLES = ['satici', 'salon', 'admin']

/** Kitabxananı idarə edə bilən rollar (bölmə 6: baş admin + yarım admin). */
export const LIBRARY_ROLES = ['admin', 'librarian']

/** Kulub onayını verə bilən rollar (bölmə 7: baş admin VƏ YA yarım admin). */
export const CLUB_APPROVER_ROLES = ['admin', 'librarian']

/** Panel başlığı üçün rol etiketi (yeni rollar üçün düşürücü deyil). */
export function roleLabel(role?: string | null): string {
  return ROLE_LABEL[role ?? 'user'] ?? 'İstifadəçi'
}
