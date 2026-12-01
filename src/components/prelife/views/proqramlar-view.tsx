'use client'

import { useState } from 'react'
import { Play } from 'lucide-react'
import { ViewHeader } from '@/components/prelife/view-shell'
import { PSY_PROGRAMS } from '@/lib/data'
import { useToast } from '@/hooks/use-toast'

const FILTERS = ['Hamısı', 'Stres', 'Yuxu', 'Diqqət', 'Motivasiya']

export default function ProqramlarView() {
  const { toast } = useToast()
  const [active, setActive] = useState('Hamısı')

  const list = active === 'Hamısı' ? PSY_PROGRAMS : PSY_PROGRAMS.filter((p) => p.cat === active)

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Meditation · Proqramlar"
        title="Proqramlar"
        sub="Bələdçili treklər — addım-addım vərdiş"
      />

      {/* Promo kart */}
      <section className="pl-card p-5 sm:p-6">
        <p className="pl-eyebrow">
          <i aria-hidden="true" />
          Bələdçili proqramları izlə
        </p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
          Addım-addım treklər — vərdişi sakitcə qurur
        </h2>
        <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-[var(--muted)]">
          Hər proqram bir məqsədə həsr olunub: qısa seanslar, aydın izahlar və hər addımda görünən
          irəliləyiş. Treki seç, ilk sessiyadan başla — qalanını məşq özü aparar.
        </p>
      </section>

      {/* Filtr */}
      <div
        className="no-scrollbar mt-6 flex gap-2 overflow-x-auto py-0.5"
        role="group"
        aria-label="Proqram filtri"
      >
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            className="filter"
            data-active={active === f}
            onClick={() => setActive(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Proqram gridi */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <article key={p.name} className="pl-card flex flex-col p-5">
            <div className="flex items-center gap-2">
              <span className="tag">{p.cat}</span>
              {p.badge && (
                <span
                  className={`rounded-full px-2.5 py-1 text-[10.5px] font-bold uppercase ${
                    p.badge === 'Hit'
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'bg-[#5B6947] text-white'
                  }`}
                >
                  {p.badge}
                </span>
              )}
            </div>

            <h3 className="mt-3 text-[15px] font-semibold text-[var(--ink)]">{p.name}</h3>
            <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-[var(--muted)]">
              {p.desc}
            </p>

            <div className="mt-4 flex items-center justify-between text-[12.5px] font-semibold text-[var(--ink)]">
              <span>
                {p.sessions} sessiya · {p.minutes} dəq
              </span>
              <span className="text-[var(--muted)]">0%</span>
            </div>
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[var(--tint)]">
              <div className="h-full w-[0%] rounded-full bg-[var(--accent)]" />
            </div>

            <button
              type="button"
              onClick={() => toast({ title: p.name, description: 'Proqram səhifəsi tezliklə' })}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-full border border-[var(--line-strong)] px-5 py-2 text-[13px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
            >
              <Play className="size-3.5" aria-hidden="true" />
              Başla
            </button>
          </article>
        ))}
      </div>
    </div>
  )
}
