/** Hər bölmənin özünə məxsus şəkli — tünd (gecə) və açıq (gündüz) versiya.
 *  Kənar ambiyent panelində və sidemenu yığılmış kartlarında istifadə olunur. */
export const GROUP_IMAGE: Record<string, { dark: string; light: string }> = {
  idman: { dark: '/images/ambience/idman.jpg', light: '/images/ambience/light/idman.jpg' },
  qidalanma: {
    dark: '/images/ambience/qidalanma.jpg',
    light: '/images/ambience/light/qidalanma.jpg',
  },
  psixologiya: {
    dark: '/images/ambience/psixologiya.jpg',
    light: '/images/ambience/light/psixologiya.jpg',
  },
  kitablar: { dark: '/images/ambience/kitablar.jpg', light: '/images/ambience/light/kitablar.jpg' },
  abunelik: {
    dark: '/images/ambience/abunelik.jpg',
    light: '/images/ambience/light/abunelik.jpg',
  },
}

/** Bölmə id-sinə görə cari temaya uyğun şəkil */
export function groupImage(id: string, dark: boolean): string {
  const g = GROUP_IMAGE[id] ?? GROUP_IMAGE.idman
  return dark ? g.dark : g.light
}
