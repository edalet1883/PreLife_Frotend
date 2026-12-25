// Rolların mərkəzi reyestri — "Öz İşim" yetkili sistemi.
//   • Hər kəs adi istifadəçi ("user") kimi qeydiyyatdan keçir.
//   • Yetkili rollarını YALNIZ baş admin verir və geri ala bilir.
//   • Hər yetkili rol saytdakı bir bölməyə uyğundur (demo hesablarla birlikdə).
// Yeni rol əlavə edəndə: buraya yaz + admin/users route-a əlavə et + seed.mjs.

export const STAFF_ROLES = ['psychologist', 'dietoloq', 'trainer', 'librarian'] as const
export type StaffRole = (typeof STAFF_ROLES)[number]

export const ROLE_LABEL: Record<string, string> = {
  user: 'İstifadəçi',
  psychologist: 'Psixoloq',
  dietoloq: 'Dietoloq',
  trainer: 'İdman mütəxəssisi',
  librarian: 'Kitablar kuratoru',
  admin: 'Baş admin',
}

/** Hər yetkili rolunun cavabdeh olduğu sayt bölməsi. */
export const ROLE_SECTION: Record<string, string> = {
  psychologist: 'Psixologiya',
  dietoloq: 'Qidalanma',
  trainer: 'İdman',
  librarian: 'Kitablar',
}

/** "Öz İşim" bölməsini görə bilən rollar (yetkililər + baş admin). */
export function isStaffRole(role?: string | null): boolean {
  if (!role) return false
  return role === 'admin' || (STAFF_ROLES as readonly string[]).includes(role)
}

/** Panel başlığı üçün rol etiketi (yeni rollar üçün düşürücü deyil). */
export function roleLabel(role?: string | null): string {
  return ROLE_LABEL[role ?? 'user'] ?? 'İstifadəçi'
}
