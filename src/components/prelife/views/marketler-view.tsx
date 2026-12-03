'use client'

import { useState } from 'react'
import { ChevronRight, Clock, MapPin, Phone, Star } from 'lucide-react'
import { ViewHeader, SectionHead } from '@/components/prelife/view-shell'
import { MARKETS } from '@/lib/data'
import { usePreLife, type ViewId } from '@/lib/store'

const REGIONS = ['Hamısı', ...Array.from(new Set(MARKETS.map((m) => m.region)))]

export default function MarketlerView() {
  const [region, setRegion] = useState('Hamısı')
  const setView = usePreLife((s) => s.setView)

  const list = MARKETS.filter((m) => region === 'Hamısı' || m.region === region)

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Diet · Menyunu al"
        title="Marketlər"
        sub="Tərəfdaş marketlər — ünvanları, saatları və qiymət səviyyəsi"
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

      {/* Market grid — şəkil sağda, məlumat solda */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {list.map((m) => (
          <article key={m.name} className="pl-card overflow-hidden sm:flex sm:flex-row-reverse">
            <div className="h-40 shrink-0 sm:h-auto sm:w-52">
              <img src={m.image} alt={m.name} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 flex-1 p-4 sm:p-5">
              <p className="text-[14px] font-bold text-[var(--accent-text)]">{m.level}</p>
              <p className="mt-1 text-[17px] font-semibold">{m.name}</p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--muted)]">{m.desc}</p>
              <p className="mt-1.5 flex items-center gap-1 text-[14.5px] text-[var(--muted)]">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                {m.region}
              </p>
              <p className="mt-1 flex items-center gap-1 text-[14.5px]">
                <Star
                  className="h-4 w-4 shrink-0 fill-[var(--accent)] text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span className="font-semibold">{m.rating}</span>
                <span className="text-[var(--muted)]">({m.reviews} rəy)</span>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {m.tags.map((t) => (
                  <span key={t} className="tag">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[14.5px] text-[var(--muted)]">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {m.hours}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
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

      {/* Məhsul zallarına keçid — marketdə nə alacağını öncədən öyrən */}
      <div className="pl-card mt-6 flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-[16px] font-semibold">Markete getməzdən əvvəl</p>
          <p className="mt-1 text-[14px] leading-relaxed text-[var(--muted)]">
            Məhsul zallarını gəz — hər məhsulun kaloriyası, makroları və seçim məsləhəti.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setView('mehsul-zallari' as ViewId)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-5 py-2.5 text-[14px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
        >
          Məhsul zallarını gəz
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
