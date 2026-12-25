// Dietoloq panelinin ortaq SABİTLƏRİ — client + server tərəfi istifadə edir.
// (DB tələb edən server köməkçiləri: src/lib/diet-server.ts-də — client-ə daxil OLMAZ)

/** Uzmanlıq sahələri — yaş qrupu + terapi üsulları YERİNƏ (spec). */
export const EXPERTISE_OPTIONS = [
  { key: 'kilo-verme', label: 'Kilo vermə' },
  { key: 'kilo-alma', label: 'Kilo alma' },
  { key: 'sporcu', label: 'Sporcu beslenmesi' },
  { key: 'usaq', label: 'Çocuk beslenmesi' },
] as const

export const EXPERTISE_LABEL: Record<string, string> = {
  'kilo-verme': 'Kilo vermə',
  'kilo-alma': 'Kilo alma',
  sporcu: 'Sporcu beslenmesi',
  usaq: 'Çocuk beslenmesi',
}

/** Danışanın anketindəki hədəf seçimləri. */
export const SURVEY_GOALS = [
  { key: 'kilo-verme', label: 'Kilo vermə' },
  { key: 'kilo-alma', label: 'Kilo alma' },
  { key: 'saxlama', label: 'Çəkini saxlama' },
  { key: 'sporcu', label: 'İdmançı performansı' },
  { key: 'saglamliq', label: 'Sağlamlıq / sağlam qidalanma' },
] as const

export const GOAL_LABEL: Record<string, string> = {
  'kilo-verme': 'Kilo vermə',
  'kilo-alma': 'Kilo alma',
  saxlama: 'Çəkini saxlama',
  sporcu: 'İdmançı performansı',
  saglamliq: 'Sağlamlıq',
}

/** Standart öyünlər — gün və öyün bazında yemək planı üçün. */
export const MEAL_SLOTS = [
  { key: 'sahar', label: 'Səhər yeməyi' },
  { key: 'snack1', label: 'Səhər arasında' },
  { key: 'nahar', label: 'Nahar' },
  { key: 'snack2', label: 'Nahar arasında' },
  { key: 'sam', label: 'Şam yeməyi' },
] as const

/**
 * Server tərəfli "öz dietoloqu" yoxlaması: src/lib/diet-server.ts-də yerləşir.
 */

/** Vergüllə ayrılmış siyahını təmizləyib massivə çevirir. */
export function splitList(v: string | null | undefined): string[] {
  return (v ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}
