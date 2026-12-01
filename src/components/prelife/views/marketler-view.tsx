'use client'

import { useState } from 'react'
import { Clock, MapPin, Phone, Star } from 'lucide-react'
import { ViewHeader, SectionHead } from '@/components/prelife/view-shell'
import { MARKETS } from '@/lib/data'

const REGIONS = ['Hamısı', ...Array.from(new Set(MARKETS.map((m) => m.region)))]

export default function MarketlerView() {
  const [region, setRegion] = useState('Hamısı')

  const list = MARKETS.filter((m) => region === 'Hamısı' || m.region === region)

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Diet · Menyunu al"
        title="Marketlər"
        sub="Tərəfdaş marketlər və ünvanları"
      />

      <SectionHead eyebrow="Menyunu al" title="Tərəfdaş marketlər" />

      {/* Region filtri */}
      <div className="flex flex-wrap gap-2">
        {REGIONS.map((r) => (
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

      {/* Market grid */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {list.map((m) => (
          <article key={m.name} className="pl-card overflow-hidden sm:flex">
            <div className="h-40 shrink-0 sm:h-auto sm:w-44">
              <img src={m.image} alt={m.name} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="flex-1 p-4">
              <p className="text-[13px] font-bold text-[var(--accent-text)]">{m.level}</p>
              <p className="mt-1 text-[15px] font-semibold">{m.name}</p>
              <p className="mt-0.5 flex items-center gap-1 text-[12.5px] text-[var(--muted)]">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {m.region}
              </p>
              <p className="mt-1 flex items-center gap-1 text-[12.5px]">
                <Star
                  className="h-3.5 w-3.5 shrink-0 fill-[var(--accent)] text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span className="font-semibold">{m.rating}</span>
                <span className="text-[var(--muted)]">({m.reviews})</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {m.tags.map((t) => (
                  <span key={t} className="tag">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-[var(--muted)]">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {m.hours}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {m.phone}
                </span>
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(`${m.name} ${m.region}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[var(--accent-text)] hover:underline"
                >
                  Yol xəritəsi
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
