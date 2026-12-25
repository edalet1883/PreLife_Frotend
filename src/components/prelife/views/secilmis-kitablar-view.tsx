'use client'

// KİTABXANA — Kitablar bölməsi (bölmə 6, ictimai tərəf).
// Yalnız "Paylaşım izni var" onayı verilmiş kitablar görünür.
// İstifadəçi oxuyur və ya endirir — satış və ödünç verme yoxdur.
import { useEffect, useState } from 'react'
import { BookOpen, Download, FileText, Loader2 } from 'lucide-react'
import { ViewHeader, TipNote } from '@/components/prelife/view-shell'
import { usePreLife } from '@/lib/store'
import { apiJson, authHeaders } from '@/lib/client-upload'
import { useToast } from '@/hooks/use-toast'

interface Book {
  id: string; title: string; author: string; cover: string
  description: string; summary: string; hasPdf: boolean
}

export default function SecilmisKitablarView() {
  const { toast } = useToast()
  const authToken = usePreLife((s) => s.authToken)
  const [books, setBooks] = useState<Book[] | null>(null)
  const [open, setOpen] = useState<Book | null>(null)

  useEffect(() => {
    fetch('/api/library/books', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setBooks(d.books ?? []))
      .catch(() => setBooks([]))
  }, [])

  // PDF yüklə/oxu — dataUrl blob-a çevrilir; link isə birbaşa açılır
  const openBook = async (b: Book) => {
    if (!b.hasPdf) { toast({ title: 'Bu kitab üçün PDF əlavə edilməyib' }); return }
    try {
      const r = await fetch(`/api/library/books/${b.id}/file`, { headers: authHeaders(authToken ?? '', false) })
      const d = await r.json()
      if (!r.ok) throw new Error(d?.error || 'PDF alınmadı')
      if (d.isLink) { window.open(d.pdf, '_blank'); return }
      const res = await fetch(d.pdf)
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      window.open(url, '_blank')
    } catch (e) { toast({ title: 'Oxu alınmadı', description: (e as Error).message }) }
  }

  const downloadBook = async (b: Book) => {
    if (!b.hasPdf) { toast({ title: 'Bu kitab üçün PDF əlavə edilməyib' }); return }
    try {
      const r = await fetch(`/api/library/books/${b.id}/file`, { headers: authHeaders(authToken ?? '', false) })
      const d = await r.json()
      if (!r.ok) throw new Error(d?.error || 'PDF alınmadı')
      const link = document.createElement('a')
      if (d.isLink) { window.open(d.pdf, '_blank'); return }
      link.href = d.pdf
      link.download = `${b.title}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (e) { toast({ title: 'Endirmə alınmadı', description: (e as Error).message }) }
  }

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Library · Kitablar"
        title="Kitabxana"
        sub="Onaylı kitabları oxu və ya endir — ödünç və satış yoxdur"
      />

      {books === null ? (
        <div className="pl-card flex items-center justify-center gap-2 p-10 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" aria-hidden="true" /> Yüklənir...</div>
      ) : books.length === 0 ? (
        <div className="pl-card p-8 text-center">
          <BookOpen className="mx-auto size-8 text-[var(--muted)]" aria-hidden="true" />
          <p className="mt-3 text-[15px] font-semibold text-[var(--ink)]">Kitabxana hələ boşdur</p>
          <p className="mt-1 text-[13.5px] text-[var(--muted)]">Kitablar baş admin və yarım admin tərəfindən əlavə olunur; "paylaşım izni" verilən kitablar burada görünür.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((b) => (
            <article key={b.id} className="pl-card flex flex-col overflow-hidden">
              <div className="relative aspect-[16/10] bg-[var(--tint)]">
                {b.cover ? (
                  <img src={b.cover} alt={`${b.title} — üz qabığı`} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center text-[var(--muted)]"><BookOpen className="size-9" aria-hidden="true" /></span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-[16px] font-semibold text-[var(--ink)]">{b.title}</h3>
                <p className="mt-0.5 text-[13px] text-[var(--muted)]">{b.author}</p>
                {b.description && <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-[var(--muted)]">{b.description}</p>}
                <div className="mt-auto flex gap-1.5 pt-4">
                  <button type="button" onClick={() => setOpen(b)} className="flex-1 rounded-full border border-[var(--line-strong)] px-3 py-2 text-[13px] font-semibold hover:border-[var(--accent)]">Xülasə</button>
                  <button type="button" disabled={!b.hasPdf} onClick={() => openBook(b)} className="inline-flex items-center gap-1 rounded-full bg-[var(--deep)] px-3.5 py-2 text-[13px] font-semibold text-[var(--deep-ink)] hover:opacity-90 disabled:opacity-40">
                    <FileText className="size-3.5" aria-hidden="true" /> Oxu
                  </button>
                  <button type="button" disabled={!b.hasPdf} onClick={() => downloadBook(b)} aria-label="Endir" className="rounded-full border border-[var(--line-strong)] p-2 text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)] disabled:opacity-40">
                    <Download className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Xülasə modalı */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={open.title}>
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-[var(--r-xl)] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-2xl sm:rounded-[var(--r-xl)] sm:p-6">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-[12px] bg-[var(--deep)] text-[var(--deep-ink)]">
                <BookOpen className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-[17px] font-bold text-[var(--ink)]">{open.title}</h3>
                <p className="text-[13px] text-[var(--muted)]">{open.author}</p>
              </div>
              <button type="button" onClick={() => setOpen(null)} aria-label="Bağla" className="rounded-full p-1.5 text-[var(--muted)] hover:bg-[var(--tint)]">×</button>
            </div>
            {open.description && <p className="mt-4 text-[13.5px] font-semibold text-[var(--ink)]">{open.description}</p>}
            <p className="mt-2 whitespace-pre-wrap text-[14px] leading-relaxed text-[var(--muted)]">{open.summary || 'Xülasə əlavə edilməyib.'}</p>
          </div>
        </div>
      )}

      <TipNote>
        Kitab oxu və endirmə üçün pulsuzdur. Yeni kitablar baş admin / yarım admin tərəfindən "paylaşım izni"
        onayı ilə yayımlanır — onaysız kitablar kataloqda görünmür.
      </TipNote>
    </div>
  )
}
