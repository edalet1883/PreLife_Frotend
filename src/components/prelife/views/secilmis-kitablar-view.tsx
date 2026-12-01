'use client'

import { BookOpen } from 'lucide-react'
import { ViewHeader } from '@/components/prelife/view-shell'
import { BOOKS } from '@/lib/data'
import { useToast } from '@/hooks/use-toast'

export default function SecilmisKitablarView() {
  const { toast } = useToast()
  const featured = BOOKS.filter((b) => b.featured)

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Library · Seçilmişlər"
        title="Seçilmiş Kitablar"
        sub="Ayına dəyər başlıqlar — xülasələri ilə"
      />

      {/* Promo kart */}
      <section className="pl-card p-5 sm:p-6">
        <p className="pl-eyebrow">
          <i aria-hidden="true" />
          İlk ay bizdən
        </p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
          Ayına dəyər başlıqlar — xülasələri ilə
        </h2>
        <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-[var(--muted)]">
          Hər ay seçilmiş kitablar və on beş dəqiqəlik xülasələr — bir premium oxu təcrübəsində.
          Qeydiyyat və birinci ay pulsuzdur.
        </p>
        <button
          type="button"
          onClick={() =>
            toast({
              title: 'Seçilmiş kitablar',
              description: 'Premium oxu təcrübəsi tezliklə hazır olacaq',
            })
          }
          className="mt-4 rounded-full bg-[var(--deep)] px-5 py-2.5 text-[13px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
        >
          Seçilmiş kitabları oxu
        </button>
      </section>

      {/* Featured kitab gridi */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {featured.map((b, i) => (
          <article key={b.name} className="flex flex-col">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[16px] border border-[var(--line)]">
              <img
                src={b.image}
                alt={`${b.name} — ${b.author}`}
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
              />
              {b.badge && (
                <span
                  className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[10.5px] font-bold uppercase ${
                    b.badge === 'Hit'
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'bg-[#5B6947] text-white'
                  }`}
                >
                  {b.badge}
                </span>
              )}
              {i === 0 && (
                /* Qeyd: .tag unlayered css utiliti-ləri üstələdiyi üçün rənglər inline verilib */
                <span
                  className="tag absolute right-2.5 top-2.5 bg-[var(--surface)]/90 backdrop-blur"
                  style={{ borderColor: 'var(--accent)', color: 'var(--accent-text)' }}
                >
                  Ayın kitabı
                </span>
              )}
            </div>
            <h3 className="mt-2.5 text-[14px] font-semibold text-[var(--ink)]">{b.name}</h3>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">{b.author}</p>
            <p className="mt-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-[var(--accent-text)]">
              <BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
              15 dəq xülasə
            </p>
          </article>
        ))}
      </div>
    </div>
  )
}
