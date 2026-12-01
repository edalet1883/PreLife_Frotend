'use client'

import { useState } from 'react'
import { Bookmark } from 'lucide-react'
import { SectionHead, ViewHeader } from '@/components/prelife/view-shell'
import { BOOKS, BOOK_CATS } from '@/lib/data'
import { useToast } from '@/hooks/use-toast'

export default function KolleksiyalarView() {
  const { toast } = useToast()
  const [cat, setCat] = useState('Hamısı')

  const list = cat === 'Hamısı' ? BOOKS : BOOKS.filter((b) => b.cats.includes(cat))
  // "Ayın kitabı" — ilk featured kitab
  const monthBook = BOOKS.find((b) => b.featured)

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Library · Rəflər"
        title="Kolleksiyalar"
        sub="Mərhələnə uyğun seçilmiş rəflər"
        right={
          <button
            type="button"
            onClick={() =>
              toast({ title: 'Rəfim', description: 'Şəxsi rəf sistemi tezliklə hazır olacaq' })
            }
            className="inline-flex items-center gap-2 rounded-full border border-[var(--line-strong)] px-4 py-2 text-[13px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
          >
            <Bookmark className="size-4" aria-hidden="true" />
            Rəfim (0)
          </button>
        }
      />

      <SectionHead
        eyebrow="Kolleksiyaları kəşf et"
        title="İndi olduğun mərhələyə uyğun seçilmiş rəflər"
      />

      {/* Kateqoriya filtri */}
      <div
        className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-0.5"
        role="group"
        aria-label="Rəf kateqoriyaları"
      >
        {BOOK_CATS.map((c) => (
          <button
            key={c}
            type="button"
            className="filter"
            data-active={cat === c}
            onClick={() => setCat(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Kitab gridi */}
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-6">
        {list.map((b) => {
          const isMonthBook = monthBook !== undefined && b.name === monthBook.name
          return (
            <button
              key={b.name}
              type="button"
              onClick={() => toast({ title: b.name, description: 'Kitab səhifəsi tezliklə' })}
              className="group flex flex-col text-left"
              aria-label={`${b.name} — ${b.author}`}
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[16px] border border-[var(--line)]">
                <img
                  src={b.image}
                  alt={`${b.name} — ${b.author}`}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                {b.badge && (
                  <span
                    className={`absolute left-2 top-2 rounded-full px-2.5 py-1 text-[10.5px] font-bold uppercase ${
                      b.badge === 'Hit'
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'bg-[#5B6947] text-white'
                    }`}
                  >
                    {b.badge}
                  </span>
                )}
                {isMonthBook && (
                  /* Qeyd: .tag unlayered css utiliti-ləri üstələdiyi üçün rənglər inline verilib */
                  <span
                    className="tag absolute right-2 top-2 bg-[var(--surface)]/90 backdrop-blur"
                    style={{ borderColor: 'var(--accent)', color: 'var(--accent-text)' }}
                  >
                    Ayın kitabı
                  </span>
                )}
              </div>
              <h3 className="mt-2 text-[13.5px] font-semibold leading-snug text-[var(--ink)]">
                {b.name}
              </h3>
              <p className="mt-0.5 text-[11.5px] text-[var(--muted)]">{b.author}</p>
            </button>
          )
        })}
      </div>
    </div>
  )
}
