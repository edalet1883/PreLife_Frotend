// Kabinet jurnalı — hər dəyişikliyi yazır (kim, nə, nə vaxt).
import { db } from '@/lib/db'

export async function logAction(specialistId: string, sessionId: string | null, action: string, detail: string) {
  try {
    await db.sessionLog.create({ data: { specialistId, sessionId, action, detail } })
  } catch (e) {
    console.error('log yazıla bilmədi:', e)
  }
}
