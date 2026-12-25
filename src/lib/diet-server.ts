// Dietoloq panelinin SERVER köməkçiləri (yalnız API route-lar istifadə edir).
// Bu faylı client komponentlərinə import ETMƏK OLMAZ — db (node:fs) tələb edir.
import { db } from '@/lib/db'

/**
 * "Öz dietoloqu" yoxlaması: bu dietoloqla danışanın arasında (statusu ləğv
 * edilməmiş) diet görüşü varmı? — GİZLİLİYİN əsas qaydası: anketi və yemək
 * planını yalnız danışanın özü və ÖZ dietoloqu görür (admin da görmür).
 */
export async function isMyDietClient(dietitianId: string, clientId: string): Promise<boolean> {
  const s = await db.session.findFirst({
    where: {
      kind: 'diet',
      psychologistId: dietitianId,
      clientId,
      status: { not: 'cancelled' },
    },
    select: { id: true },
  })
  return Boolean(s)
}
