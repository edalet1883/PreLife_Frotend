'use client'

import { useMemo, useState } from 'react'
import { MapPin, Star, Users } from 'lucide-react'
import { ViewHeader } from '@/components/prelife/view-shell'
import { useToast } from '@/hooks/use-toast'
import { GYMS, type Gym } from '@/lib/data'

export default function ZallarView() {
  const { toast } = useToast()
  const [region, setRegion] = useState('Hamısı')

  const regions = useMemo(
    () => ['Hamısı', ...Array.from(new Set(GYMS.map((g) => g.region)))],
    []
  )

  const filtered = useMemo(
    () => GYMS.filter((g) => region === 'Hamısı' || g.region === region),
    [region]
  )

  const handleDetails = (g: Gym) => {
    toast({ title: g.name, description: 'Zal səhifəsi tezliklə əlavə olunacaq' })
  }

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Gym · Zallar"
        title="Zallar və Tərəfdaşlar"
        sub="Şəhərdəki ən yaxşı idman zalları"
      />

      {/* Region filtri */}
      <div className="no-scrollbar -mx-1 mb-6 flex gap-2 overflow-x-auto px-1 py-0.5">
        {regions.map((r) => (
          <button
            key={r}
            type="button"
            className="filter"
            data-active={region === r}
            onClick={() => setRegion(r)}
          >
            {r}
          </button>
        ))}
      </div>

      {/* Zal gridi */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((g) => (
          <article key={g.name} className="pl-card flex flex-col overflow-hidden">
            <div className="relative aspect-[16/10]">
              <img
                src={g.image}
                alt={g.name}
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[var(--surface)]/90 px-3 py-1 text-[13.5px] font-bold text-[var(--accent-text)] backdrop-blur">
                {g.price} ₼/ay
              </span>
            </div>

            <div className="flex flex-1 flex-col p-4">
              <h3 className="text-[16.5px] font-semibold text-[var(--ink)]">{g.name}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-[13px] text-[var(--muted)]">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                {g.region}
              </p>

              <div className="mt-2 flex items-center gap-1.5">
                <Star
                  className="size-3.5 fill-[var(--accent)] text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span className="text-[14px] font-bold text-[var(--ink)]">{g.rating}</span>
                <span className="text-[13px] text-[var(--muted)]">({g.reviews})</span>
              </div>

              <p className="mt-2 text-[14px] leading-relaxed text-[var(--muted)]">{g.desc}</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {g.tags.slice(0, 3).map((t) => (
                  <span key={t} className="tag">
                    {t}
                  </span>
                ))}
                {g.tags.length > 3 && <span className="tag">+{g.extra}</span>}
              </div>

              <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                <span className="flex items-center gap-1.5 text-[12.5px] text-[var(--muted)]">
                  <Users className="size-3.5 shrink-0" aria-hidden="true" />
                  2 məşqçi
                </span>
                <button
                  type="button"
                  onClick={() => handleDetails(g)}
                  className="rounded-full border border-[var(--line-strong)] px-4 py-1.5 text-[13.5px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
                >
                  Ətraflı bax
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="py-10 text-center text-[14px] text-[var(--muted)]">
          Bu regionda zal tapılmadı.
        </p>
      )}
    </div>
  )
}
