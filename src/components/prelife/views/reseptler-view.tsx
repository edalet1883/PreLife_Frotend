'use client'

import { useState } from 'react'
import { ArrowUpRight, Clock, Star } from 'lucide-react'
import { ViewHeader } from '@/components/prelife/view-shell'
import { useToast } from '@/hooks/use-toast'
import { RECIPES } from '@/lib/data'

const CATS = ['Hamısı', ...Array.from(new Set(RECIPES.map((r) => r.cat)))]

export default function ReseptlerView() {
  const { toast } = useToast()
  const [cat, setCat] = useState('Hamısı')

  const list = RECIPES.filter((r) => cat === 'Hamısı' || r.cat === cat)

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Diet · Şef kitabxanası"
        title="Reseptlər"
        sub="Şef kitabxanası — kaloriya nəzərə alınaraq"
      />

      {/* Filtr çipləri */}
      <div className="flex flex-wrap gap-2">
        {CATS.map((c) => (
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

      {/* Resept grid */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((r) => (
          <article key={r.name} className="pl-card overflow-hidden">
            <div className="relative">
              <img
                src={r.image}
                alt={r.name}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[var(--surface)]/90 px-3 py-1 text-[12px] font-bold text-[var(--accent-text)] backdrop-blur">
                {r.kcal} kkal
              </span>
              {r.badge && (
                <span className="absolute left-2.5 top-2.5 rounded-full bg-[var(--accent)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--accent-ink)]">
                  {r.badge}
                </span>
              )}
            </div>
            <div className="p-4">
              <p className="text-[14.5px] font-semibold">{r.name}</p>
              <p className="mt-0.5 text-[12px] text-[var(--muted)]">
                {r.cat} · {r.level}
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <span className="flex items-center gap-0.5" aria-label="Reytinq: 5 ulduz">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star
                      key={i}
                      className="h-3 w-3 fill-[var(--accent)] text-[var(--accent)]"
                      aria-hidden="true"
                    />
                  ))}
                </span>
                <span className="ml-auto flex items-center gap-1 text-[12px] text-[var(--muted)]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {r.time} dəq
                </span>
              </div>
              <button
                type="button"
                onClick={() => toast({ title: 'Resept səhifəsi tezliklə' })}
                className="mt-3 flex items-center gap-1 text-[12.5px] font-semibold text-[var(--accent-text)] transition-opacity hover:underline"
              >
                Resepti aç
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
