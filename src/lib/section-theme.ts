/**
 * Bölmə rəng mövzuları — PreLife dizayn spesifikasiyasından (Startup Capstone PDF).
 * Hər bölmənin öz palitrası var; aktiv görünüşə görə səhifənin
 * vurğu (accent) rəngləri dəyişir (globals.css-dəki .theme-* klassları).
 *
 * PDF palitraları:
 * - İdman (GYM, spor, hocılar, Aİ):  Bone #E6E0D6 · Merlot #4B1E23 · Graphite #121212
 *   (Tobacco, Midnight, Olive istifadə edilmir)
 * - Diet:                            Deep Olive #6B663D · Golden Sand #D4B897 ·
 *   Champagne Glow #E5D6C2 · Silk White #F0ECE4 · Crystal Clear #F7F7F5
 * - Psikoloji (Psikoloqlar):         Sapphire #3A6EA5 · Navy #1B2A6A · Warm Taupe #A89F9A ·
 *   Champagne #EAE3DC · Ivory #F8F5F0
 * - Meditasyon (Nəfəs):              Dry Sage #A3A98D · Taupe · Ivory
 * - Video (bütün bölmələrdə eyni):   Midnight Violet #3D2451 · Dry Sage #9C9C74
 * - Kitab:                           Walnut #75643E · Camel #C4956A · Espresso #3D2B1A ·
 *   Sand #E8D3B0 · Warm Ivory #F1E9DC (Honey Garlic, Whiskey Sour istifadə edilmir)
 * - Abunəlik (ödəniş):               Terracotta #964836 · Natural Straw #C9AF80 ·
 *   Deep Umber #4B3621 · Creamy White #EDE9DF (Yale Blue, Cool Steel, Soft Gold istifadə edilmir)
 */

/** Görünüşə görə fərqli mövzu tələb edən alt-bölmələr */
const VIEW_THEME_OVERRIDE: Record<string, string | null> = {
  // Psixologiya daxilində:
  mesqler: 'theme-meditasyon', // Nəfəs / meditasyon — Dry Sage palitrası
  'tdb-videolari': 'theme-video', // Video bölməsi — Midnight Violet + Dry Sage
  // Ayarlar — qlobal brend rəngi (bölmə mövzusu yoxdur)
  ayarlar: null,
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
