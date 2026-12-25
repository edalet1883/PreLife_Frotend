// "Öz İşim" — rol üzrə standart vəzifələr + avtomatik seed.
// Baş admin vəzifələri idarə edir; buradakı dəst YALNIZ ilkin (boş baza)
// vəziyyət üçün bir dəfə yazılır. Yeni dəst lazım olanda VERSION-i artır.
import { db } from '@/lib/db'

export const WORK_TASKS_VERSION = 2

export interface WorkTaskSeed {
  id: string
  role: 'psychologist' | 'dietoloq' | 'all'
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
