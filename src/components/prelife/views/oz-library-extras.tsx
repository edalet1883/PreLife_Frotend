'use client'

// Öz İşim — KİTABXANA tabı (bölmə 6: baş admin + yarım admin).
// Kitab: ad, müəllif, üz qabığı, açıqlama, xülasə, PDF (link VƏ YA fayl).
// "Paylaşım izni var" onayı olmadan kitab kataloqda görünmür.
import { useCallback, useEffect, useRef, useState } from 'react'
import { BookOpen, FileText, ImagePlus, Loader2, Plus, ShieldCheck, Trash2, Upload } from 'lucide-react'
import { apiJson, authHeaders, fileToUploadDataUrl } from '@/lib/client-upload'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

const inputCls = 'w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-[14px] text-[var(--ink)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)]'

interface BookRow {
  id: string; title: string; author: string; cover: string; description: string
  summary: string; pdfUrl: string; sharePermission: boolean; hasPdf?: boolean
}

export function LibraryTab({ token, compact = false }: { token: string; compact?: boolean }) {
  const { toast } = useToast()
  const [books, setBooks] = useState<BookRow[] | null>(null)
  const [form, setForm] = useState({ title: '', author: '', description: '', summary: '', pdfUrl: '' })
  const [cover, setCover] = useState('')
  const [pdfData, setPdfData] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const coverRef = useRef<HTMLInputElement>(null)
  const pdfRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    try {
      // Kitabxana idarəçiləri üçün: /api/library/manage — hamısı (onaysızlar da)
      const d = await apiJson<{ books: BookRow[] }>('/api/library/manage', { headers: authHeaders(token) })
      setBooks(d.books)
    } catch { setBooks([]) }
  }, [token])
  useEffect(() => { load() }, [load])

  const reset = () => { setEditId(null); setForm({ title: '', author: '', description: '', summary: '', pdfUrl: '' }); setCover(''); setPdfData('') }
  const startEdit = (b: BookRow) => {
    setEditId(b.id)
    setForm({ title: b.title, author: b.author, description: b.description, summary: b.summary, pdfUrl: b.pdfUrl })
    setCover(b.cover); setPdfData('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submit = async () => {
    if (!form.title.trim() || !form.author.trim()) { toast({ title: 'Kitab adı və müəllif tələb olunur' }); return }
    setBusy(true)
    try {
      const payload = { ...(editId ? { id: editId } : {}), ...form, cover, ...(pdfData ? { pdfData } : {}) }
      if (editId) {
        await apiJson('/api/library/manage', { method: 'PATCH', headers: authHeaders(token), body: JSON.stringify(payload) })
        toast({ title: 'Kitab yeniləndi' })
      } else {
        await apiJson('/api/library/manage', { method: 'POST', headers: authHeaders(token), body: JSON.stringify(payload) })
        toast({ title: 'Kitab əlavə edildi', description: '"Paylaşım izni" verəndə kataloqda görünəcək' })
      }
      reset(); load()
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) } finally { setBusy(false) }
  }

  const toggleShare = async (b: BookRow) => {
    try {
      await apiJson('/api/library/manage', { method: 'PATCH', headers: authHeaders(token), body: JSON.stringify({ id: b.id, sharePermission: !b.sharePermission }) })
      toast({ title: b.sharePermission ? 'Paylaşım izni geri alındı' : 'Kitab yayımlandı ✓', description: b.sharePermission ? 'Kitab kataloqda gizlədildi' : 'İndi istifadəçilər oxuya və endirə bilər' })
      load()
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) }
  }

  const del = async (id: string) => {
    try { await apiJson(`/api/library/manage?id=${id}`, { method: 'DELETE', headers: authHeaders(token) }); toast({ title: 'Kitab silindi' }); load() } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) }
  }

  const openPdf = async (b: BookRow) => {
    try {
      const r = await fetch(`/api/library/books/${b.id}/file`, { headers: authHeaders(token, false) })
      const d = await r.json()
      if (!r.ok) throw new Error(d?.error || 'PDF yoxdur')
      if (d.isLink) { window.open(d.pdf, '_blank'); return }
      const res = await fetch(d.pdf)
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      window.open(url, '_blank')
    } catch (e) { toast({ title: 'PDF açılmadı', description: (e as Error).message }) }
  }

  return (
    <div className="space-y-4">
      {!compact && (
        <div className="pl-card p-5 sm:p-6">
          <p className="pl-eyebrow"><i aria-hidden="true" />{editId ? 'Kitabı redaktə et' : 'Yeni kitab əlavə et'}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <input className={inputCls} placeholder="Kitab adı" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <input className={inputCls} placeholder="Müəllif" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
            <input className={inputCls} placeholder="Açıqlama (qısa)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <input className={inputCls} placeholder="PDF linki (https://...)" value={form.pdfUrl} onChange={(e) => setForm({ ...form, pdfUrl: e.target.value })} />
          </div>
          <textarea className={`${inputCls} mt-3`} rows={3} placeholder="Xülasə (oxucular üçün)" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => coverRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3.5 py-2 text-[13px] font-semibold hover:border-[var(--accent)]">
              <ImagePlus className="size-3.5" aria-hidden="true" /> {cover ? 'Üz qabığı ✓' : 'Üz qabığı'}
            </button>
            <button type="button" onClick={() => pdfRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3.5 py-2 text-[13px] font-semibold hover:border-[var(--accent)]">
              <Upload className="size-3.5" aria-hidden="true" /> {pdfData ? 'PDF ✓' : 'PDF faylı yüklə'}
            </button>
            {cover && <img src={cover} alt="" className="size-10 rounded-lg border border-[var(--line)] object-cover" />}
            <button type="button" disabled={busy} onClick={submit} className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-4 py-2 text-[14px] font-semibold text-[var(--deep-ink)] hover:opacity-90 disabled:opacity-50">
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />} {editId ? 'Yadda saxla' : 'Əlavə et'}
            </button>
            {editId && <button type="button" onClick={reset} className="rounded-full border border-[var(--line-strong)] px-3.5 py-2 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]">Ləğv et</button>}
            <input ref={coverRef} type="file" accept="image/*" className="hidden" onChange={async (e) => {
              const f = e.target.files?.[0]; if (!f) return
              try { setCover(await fileToUploadDataUrl(f)) } catch (err) { toast({ title: 'Yüklənmədi', description: (err as Error).message }) }
            }} />
            <input ref={pdfRef} type="file" accept="application/pdf" className="hidden" onChange={async (e) => {
              const f = e.target.files?.[0]; if (!f) return
              try { setPdfData(await fileToUploadDataUrl(f)); toast({ title: 'PDF hazır', description: f.name }) } catch (err) { toast({ title: 'Yüklənmədi', description: (err as Error).message }) }
            }} />
          </div>
        </div>
      )}

      {books === null ? (
        <div className="pl-card flex items-center justify-center gap-2 p-8 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" /> Yüklənir...</div>
      ) : books.length === 0 ? (
        <p className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">Kitabxana boşdur — yuxarıdakı formadan ilk kitabı əlavə edin.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((b) => (
            <div key={b.id} className="pl-card overflow-hidden">
              <div className="relative aspect-[16/10] bg-[var(--tint)]">
                {b.cover ? <img src={b.cover} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <span className="absolute inset-0 flex items-center justify-center text-[var(--muted)]"><BookOpen className="size-8" aria-hidden="true" /></span>}
                <span className={cn('absolute left-2 top-2 rounded-full px-2 py-0.5 text-[11px] font-bold', b.sharePermission ? 'bg-[var(--good)]/90 text-white' : 'bg-[var(--alert)]/90 text-white')}>
                  {b.sharePermission ? 'Yayımlanıb' : 'Paylaşım icazəsi yoxdur'}
                </span>
              </div>
              <div className="p-4">
                <p className="truncate text-[15px] font-semibold text-[var(--ink)]">{b.title}</p>
                <p className="mt-0.5 truncate text-[13px] text-[var(--muted)]">{b.author}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => toggleShare(b)} className={cn('inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-semibold', b.sharePermission ? 'border border-[var(--line-strong)] text-[var(--muted)] hover:text-[var(--ink)]' : 'bg-[var(--good)]/12 text-[var(--good)] hover:bg-[var(--good)]/20')}>
                    <ShieldCheck className="size-3.5" aria-hidden="true" /> {b.sharePermission ? 'İcazəni geri al' : 'Paylaşım izni ver'}
                  </button>
                  <button type="button" onClick={() => startEdit(b)} className="rounded-full border border-[var(--line-strong)] px-3 py-1.5 text-[12.5px] font-semibold hover:border-[var(--accent)]">Redaktə</button>
                  {b.hasPdf && <button type="button" onClick={() => openPdf(b)} className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-[var(--accent-text)] hover:underline"><FileText className="size-3.5" aria-hidden="true" /> PDF</button>}
                  <button type="button" onClick={() => del(b.id)} aria-label="Sil" className="rounded-full p-1.5 text-[var(--muted)] hover:text-[var(--alert)]"><Trash2 className="size-4" aria-hidden="true" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
