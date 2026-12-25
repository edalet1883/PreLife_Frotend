'use client'

// Müştəri tərəfi yükləmə köməkçiləri.
// Şəkillər brauzerdə kiçildilir (maks. 1200px, JPEG) — bazaya yazılan
// dataUrl həcmini azaldır. PDF-lər olduğu kimi oxunur (maks. 8 MB).

/** Şəkli kiçildib JPEG dataUrl-ə çevirir. */
export async function fileToImageDataUrl(file: File, maxSide = 1200, quality = 0.72): Promise<string> {
  const raw = await new Promise<string>((res, rej) => {
    const fr = new FileReader()
    fr.onload = () => res(String(fr.result))
    fr.onerror = () => rej(new Error('Fayl oxunmadı'))
    fr.readAsDataURL(file)
  })
  // SVG/GIF kimi formatları olduğu kimi saxla (canvas render riski olmasın)
  if (file.type === 'image/svg+xml') return raw
  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image()
    i.onload = () => res(i)
    i.onerror = () => rej(new Error('Şəkil açılmadı'))
    i.src = raw
  })
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return raw
  ctx.drawImage(img, 0, 0, w, h)
  return canvas.toDataURL('image/jpeg', quality)
}

/** Faylı (PDF və s.) dataUrl-ə çevirir — heç bir dəyişiklik etmədən. */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const fr = new FileReader()
    fr.onload = () => res(String(fr.result))
    fr.onerror = () => rej(new Error('Fayl oxunmadı'))
    fr.readAsDataURL(file)
  })
}

/** Yükləmə üçün faylı hazırlayır: şəkil → kiçildilmiş JPEG; PDF → olduğu kimi. */
export async function fileToUploadDataUrl(file: File): Promise<string> {
  if (file.type.startsWith('image/')) return fileToImageDataUrl(file)
  if (file.size > 8 * 1024 * 1024) throw new Error('Fayl həddindən artıq böyükdür (maks. 8 MB)')
  return fileToDataUrl(file)
}

/** JSON API-yə cavab — { error } isə throw edir, yoxsa datanı qaytarır. */
export async function apiJson<T = unknown>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, init)
  const d = (await r.json().catch(() => null)) as (T & { error?: string }) | null
  if (!r.ok || !d) throw new Error(d?.error || 'Server xətası')
  return d
}

export function authHeaders(token: string, json = true): Record<string, string> {
  const h: Record<string, string> = { Authorization: `Bearer ${token}` }
  if (json) h['Content-Type'] = 'application/json'
  return h
}
