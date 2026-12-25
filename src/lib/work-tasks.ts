// "Öz İşim" — rol üzrə standart vəzifələr + avtomatik seed.
// Baş admin vəzifələri idarə edir; buradakı dəst YALNIZ ilkin (boş baza)
// vəziyyət üçün bir dəfə yazılır. Yeni dəst lazım olanda VERSION-i artır.
import { db } from '@/lib/db'

export const WORK_TASKS_VERSION = 4

export interface WorkTaskSeed {
  id: string
  role: 'psychologist' | 'dietoloq' | 'trainer' | 'librarian' | 'salon' | 'satici' | 'mekan' | 'all'
  title: string
  description: string
  priority: 'low' | 'normal' | 'high'
}

export const WORK_TASK_SEEDS: WorkTaskSeed[] = [
  {
    id: 'psy-01',
    role: 'psychologist',
    title: 'Gələn seans tələblərini gündə 2 dəfə yoxla',
    description:
      'Səhər və axşam "Seanslar" bölməsindən gözləyən tələbləri aç: hər birini 24 saat içində qəbul ya da ləğv et. Müştəri uzun müddət cavabsız qalmamalıdır.',
    priority: 'high',
  },
  {
    id: 'psy-02',
    role: 'psychologist',
    title: 'Hər seansdan əvvəl müştərinin qeydini oxu',
    description:
      'Seans başlamazdan əvvəl müştərinin yazdığı qeydi diqqətlə oxu, seansın mövzusuna uyğun hazırlaş. Zəruri hallarda əvvəlcədən qısa cavab yaz.',
    priority: 'normal',
  },
  {
    id: 'psy-03',
    role: 'psychologist',
    title: 'Seans bitəndə statusu "Bitdi" et',
    description:
      'Keçirilən hər seansı "Bitdi" olaraq işarələ — bu, gəlir hesabatının düzgün hesablanması üçün vacibdir (gəlir yalnız bitmiş seanslardan düşür).',
    priority: 'normal',
  },
  {
    id: 'psy-04',
    role: 'psychologist',
    title: 'Həftəlik təqvimini əvvəlcədən aç',
    description:
      '"Təqvim" bölməsindən gələcək həftənin boş saatlarını əvvəlcədən "boş" elan et ki, müştərilər yalnız sənin uyğun vaxtlarından seçə bilsin.',
    priority: 'low',
  },
  {
    id: 'psy-05',
    role: 'psychologist',
    title: 'Profil məlumatlarını aktual saxla',
    description:
      'Qiymət, ünvan, təhsil və sertifikat məlumatlarını dəyişəndə profili dərhal yenilə — müştəri kartda gördüyü qiyməti ödəyir.',
    priority: 'low',
  },
  {
    id: 'diet-01',
    role: 'dietoloq',
    title: 'Qida planı sorğularını cavablandır',
    description:
      'Müştərilərdən gələn qida planı istəklərini 24 saat içində cavablandır.',
    priority: 'high',
  },
  {
    id: 'diet-02',
    role: 'dietoloq',
    title: 'Həftəlik menyunu əvvəlcədən hazırla',
    description:
      '"Bugünkü menyu" bölməsi üçün gələn həftənin menyunu əvvəlcədən tərtib et və reseptlərlə uyğunlaşdır.',
    priority: 'normal',
  },
  {
    id: 'trainer-01',
    role: 'trainer',
    title: 'Həftəlik idman planını yenilə',
    description:
      '"Plan" bölməsindəki həftəlik məşq planını hər bazar ertəsi yenilə — set sayları və çəkilər aktual olsun.',
    priority: 'high',
  },
  {
    id: 'trainer-02',
    role: 'trainer',
    title: 'Məşq videolarını və zalları yoxla',
    description:
      'Məşq videolarının işlədiyini və zal məlumatlarının (ünvan, saatlar) düzgünlüyünü ayda bir dəfə yoxla.',
    priority: 'normal',
  },
  {
    id: 'lib-01',
    role: 'librarian',
    title: 'Yeni kitab xülasələrini əlavə et',
    description:
      'Ayda 2-3 yeni seçilmiş kitab və onun qısa xülasəsini "Seçilmiş kitablar" bölməsinə əlavə et.',
    priority: 'normal',
  },
  {
    id: 'lib-02',
    role: 'librarian',
    title: 'Oxu dairələrinin təqvimini yenilə',
    description:
      'Oxu dairələri və oxu məkanları haqqında məlumatları aktual saxla, yeni qrupları əlavə et.',
    priority: 'low',
  },
  {
    id: 'salon-01',
    role: 'salon',
    title: 'Salon məlumatlarını aktual saxla',
    description:
      'Qiymətlər (günlük/aylıq/illik), çalışma saatları və fotoğrafları dəyişəndə "Salonum" bölməsində dərhal yenilə.',
    priority: 'normal',
  },
  {
    id: 'salon-02',
    role: 'salon',
    title: 'Antrenor sertifikatlarını dərhal yoxla',
    description:
      'Yeni antrenor əlavə edəndə sertifikatını açıb yoxla və "Onayla" — onaysız antrenor saytda görünmür.',
    priority: 'high',
  },
  {
    id: 'satici-01',
    role: 'satici',
    title: 'Ödənilmiş sifarişləri 24 saatda qəbul et',
    description:
      '"Sifarişlər" bölməsindən yeni ödənilmiş sifarişləri qəbul et, yola sal və statusu izlə — alıcı bildirişi avtomatik alır.',
    priority: 'high',
  },
  {
    id: 'satici-02',
    role: 'satici',
    title: 'Stokları izlə',
    description:
      'Stok 0 olanda sifariş alınmır — anbarı "Məhsullarım" bölməsindən vaxtında yenilə.',
    priority: 'normal',
  },
  {
    id: 'mekan-01',
    role: 'mekan',
    title: 'Məkan məlumatlarını yenilə',
    description:
      'Çalışma saatları, imkânlar (Wi-Fi, priz, çay-kahve) və fotoğrafları aktual saxla — oxucular filtre edəndə düzgün tapmalıdır.',
    priority: 'normal',
  },
  {
    id: 'mekan-02',
    role: 'mekan',
    title: 'Məkanındakı kulub görüşlərini izlə',
    description:
      'Məkanında keçirilən oxu dairəsi görüşlərini izlə — gecə düşməsin, saatlar uyğun olsun.',
    priority: 'low',
  },
  {
    id: 'all-01',
    role: 'all',
    title: 'Bildirişləri gündəlik yoxla',
    description:
      '"Bildirişlər" bölməsindəki oxunmamış bildirişləri hər gün bir dəfə aç — ləğv və dəyişikliklər burada görünür.',
    priority: 'normal',
  },
]

/** Rol üçün filter — psixoloq öz rolunun + "all" vəzifələrini görür. */
export function roleTasksFilter(role: string) {
  return { active: true, role: { in: [role, 'all'] } }
}

/** Standart vəzifələr hələ yazılmayıbsa — bir dəfəlik seed. */
export async function ensureWorkTasksSeeded() {
  const row = await db.seedVersion.findUnique({ where: { id: 'work-tasks' } })
  if (row && row.version >= WORK_TASKS_VERSION) return
  for (const t of WORK_TASK_SEEDS) {
    await db.workTask.upsert({
      where: { id: t.id },
      create: { ...t },
      update: { ...t },
    })
  }
  await db.seedVersion.upsert({
    where: { id: 'work-tasks' },
    create: { id: 'work-tasks', version: WORK_TASKS_VERSION },
    update: { version: WORK_TASKS_VERSION },
  })
}
