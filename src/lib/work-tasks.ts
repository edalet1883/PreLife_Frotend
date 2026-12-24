// "Öz İşim" — rol üzrə standart vəzifələr + avtomatik seed.
// Boss admin vəzifələri /api/admin/tasks ilə idarə edir; buradakı
// dəst YALNIZ ilkin (boş baza) vəziyyət üçün bir dəfə yazılır —
// SeedVersion cədvəli eyni versiyanın iki dəfə yazılmasına imkan vermir.
// Yeni rol dəsti lazım olanda WORK_TASKS_VERSION-i artır və massivə əlavə et:
// yeni gələn vəzifələr (id-ləri ilə) əlavə olunur, köhnələr toxunulmaz qalır.
import { db } from '@/lib/db'

export const WORK_TASKS_VERSION = 1

export interface WorkTaskSeed {
  id: string
  role: 'psixoloq' | 'dietoloq' | 'all'
  title: string
  description: string
  priority: 'low' | 'normal' | 'high'
}

// ---- Psixoloqun standart vəzifələri (Aysu, Sabit və bütün psixoloqlar üçün) ----
export const WORK_TASK_SEEDS: WorkTaskSeed[] = [
  {
    id: 'psy-01',
    role: 'psixoloq',
    title: 'Gələn bron istəklərini gündə 2 dəfə yoxla',
    description:
      'Səhər və axşam "Kabinet" bölməsindən gözləyən istəkləri aç: gələn hər istəyi 24 saat içində qəbul ya rədd et. Müştəri uzun müddət cavabsız qalmamalıdır.',
    priority: 'high',
  },
  {
    id: 'psy-02',
    role: 'psixoloq',
    title: 'Hər seansdan əvvəl müştərinin qeydini oxu',
    description:
      'Seans başlamazdan əvvəl müştərinin "əvvəlki qeyd" bölməsində yazdığını diqqətlə oxu, seansın mövzusuna uyğun hazırlaş. Zəruri hallarda əvvəlcədən qısa cavab yaz.',
    priority: 'normal',
  },
  {
    id: 'psy-03',
    role: 'psixoloq',
    title: 'Seans bitəndə statusu "Bitdi" et',
    description:
      'Keçirilən hər seansı kabinetdə "Bitdi" olaraq işarələ — bu, hesabatın və qazancın düzgün hesablanması üçün vacibdir.',
    priority: 'normal',
  },
  {
    id: 'psy-04',
    role: 'psixoloq',
    title: 'İstirahət və məşğul saatlarını əvvəlcədən blokla',
    description:
      'Həftəlik iş planın məlumdursa "Vaxt idarəsi"ndən dolu saatları əvvəlcədən əlavə et ki, müştərilər boş vaxtına bron edib sonra ləğv etmək məcburiyyətində qalmasın.',
    priority: 'low',
  },
  {
    id: 'psy-05',
    role: 'psixoloq',
    title: 'Əhval portalı və TDB videoları weekly gözden keçir',
    description:
      '"Əhvalım", "Məşqlər və nəfəs" və "TDB videoları" bölmələrindəki məzmunun aktual və düzgün olmasına bax; səhv ya köhnə məzmun görünsə baş adminə bildir.',
    priority: 'low',
  },
  // ---- Dietoloqun standart vəzifələri ----
  {
    id: 'diet-01',
    role: 'dietoloq',
    title: 'Gələn bron istəklərini gündə 2 dəfə yoxla',
    description:
      'Səhər və axşam kabinetdəki gözləyən istəkləri cavablandır: 24 saat içində qəbul ya rədd et.',
    priority: 'high',
  },
  {
    id: 'diet-02',
    role: 'dietoloq',
    title: 'Həftəlik qida planını yenilə',
    description:
      '"Qida planları" bölməsindəki hazır planları mövsüm məhsullarına və abunəçilərin şərtlərinə uyğun yenilə.',
    priority: 'normal',
  },
  {
    id: 'diet-03',
    role: 'dietoloq',
    title: 'Seans bitəndə statusu "Bitdi" et',
    description:
      'Keçirilən hər məsləhət seansını "Bitdi" işarələ — hesabat düzgün hesablanması üçün vacibdir.',
    priority: 'normal',
  },
]

/** Standart vəzifələri YALNIZ bir dəfə yazır (SeedVersion ilə). */
export async function ensureWorkTasksSeeded(): Promise<void> {
  const key = 'work-tasks'
  const current = await db.seedVersion.findUnique({ where: { id: key } })
  if (current && current.version >= WORK_TASKS_VERSION) return

  // Yeni versiyada gələn (hələ bazada olmayan) vəzifələri tap
  const existing = await db.workTask.findMany({ where: { id: { in: WORK_TASK_SEEDS.map((t) => t.id) } }, select: { id: true } })
  const known = new Set(existing.map((e) => e.id))
  const fresh = WORK_TASK_SEEDS.filter((t) => !known.has(t.id))
  if (fresh.length > 0) {
    await db.workTask.createMany({
      data: fresh.map((t) => ({
        id: t.id,
        role: t.role,
        title: t.title,
        description: t.description,
        priority: t.priority,
        createdBy: 'seed',
      })),
    })
  }
  await db.seedVersion.upsert({
    where: { id: key },
    create: { id: key, version: WORK_TASKS_VERSION },
    update: { version: WORK_TASKS_VERSION },
  })
}

export function roleTasksFilter(role: string) {
  return { active: true, role: { in: [role, 'all'] } }
}
