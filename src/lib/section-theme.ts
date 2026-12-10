/**
 * Bölmə rəng mövzuları — PreLife dizayn spesifikasiyasından (Startup Capstone PDF).
 * Hər bölmənin öz palitrası var; aktiv görünüşə görə səhifənin
 * vurğu (accent) rəngləri dəyişir (globals.css-dəki .theme-* klassları).
 *
 * PDF palitraları (dəqiq HEX dəyərlərlə):
 * - Psixologiya (Psikoloqlar):       Sapphire #3F5DA8 · Navy #1F2290 ·
 *   Champagne #F2E8CE · Ivory #F5F4F0 (Indian Red, Garnet, Bordeaux istifadə edilmir)
 * - Meditasyon (Nəfəs):              Dry Sage #AE9A76 · Taupe #96806C · Warm Ivory #F1E8DC
 * - Video (bütün bölmələrdə eyni):   Bistre #210100 · Goldfinch #E6A341 · Butter #FECE79
 * - Diet:                            Deep Olive #6B663D · Golden Sand #D4B897 ·
 *   Champagne Glow #E5D6C2 · Silk White #F0ECC4
 * - İdman (GYM, spor, hocılar, Aİ):  Bone #E6E0D6 · Merlot #4B1E23 · Graphite #121212
 *   (Tobacco, Midnight, Olive istifadə edilmir)
 * - Kitab:                           Walnut #7A5C3E · Camel #C4956A · Espresso #3A2B1A ·
 *   Sand #EBD5B0 · Champagne #EACEAA (Honey Garlic, Whiskey Sour istifadə edilmir)
 * - Abunəlik (ödəniş):               Terracotta #964B36 · Natural Straw #C9AF8D ·
 *   Deep Umber #4B3621 · Creamy White #EDE9DF (Yale Blue, Cool Steel, Soft Gold istifadə edilmir)
*/

/** Görünüşə görə fərqli mövzu tələb edən alt-bölmələr */
const VIEW_THEME_OVERRIDE: Record<string, string | null> = {
  // Psixologiya daxilində:
  mesqler: 'theme-meditasyon', // Nəfəs / meditasyon — Dry Sage palitrası
  meditasiya: 'theme-meditasyon', // Meditasiya sessiyaları — Dry Sage · Taupe · Ivory
  'tdb-videolari': 'theme-video', // Video bölməsi — Bistre · Goldfinch · Butter
  // Ayarlar — qlobal brend rəngi (bölmə mövzusu yoxdur)
  ayarlar: null,
  // SRS Jurnalı (biznes modeli) — qlobal brend rəngi
  'srs-jurnali': null,
}

/** Bütün mövzu klassları — təmizləmək üçün */
export const THEME_CLASSES = [
  'theme-idman',
  'theme-qidalanma',
  'theme-psixologiya',
  'theme-meditasyon',
  'theme-video',
  'theme-kitablar',
  'theme-abunelik',
]

export function themeOfView(view: string, group: string): string | null {
  if (view in VIEW_THEME_OVERRIDE) return VIEW_THEME_OVERRIDE[view]
  return `theme-${group}`
}

/**
 * Aktiv görünüşə uyğun mövzu klassını <html>-ə yazır.
 * Bölmə dəyişəndə vurğu rəngləri (--accent, --deep və s.) dəyişir.
 */
export function applySectionTheme(view: string, group: string) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  THEME_CLASSES.forEach((c) => root.classList.remove(c))
  const theme = themeOfView(view, group)
  if (theme) root.classList.add(theme)
}
