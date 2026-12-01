'use client'

import { Clock, MapPin, Phone, Star } from 'lucide-react'
import { ViewHeader } from '@/components/prelife/view-shell'
import { READING_VENUES } from '@/lib/data'

export default function OxMekanlariView() {
  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Library · Məkanlar"
        title="Oxu Məkanları"
        sub="Dərin səhifələr üçün sakit otaqlar və kafelər"
      />

      {/* Promo kart */}
      <section className="pl-card p-5 sm:p-6">
        <p className="pl-eyebrow">
          <i aria-hidden="true" />
          Oxu məkanlarına get
        </p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
          Dərin səhifələr üçün sakit otaqlar və kafelər
        </h2>
        <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-[var(--muted)]">
          Səssiz zonalar, iş masaları, təbii işıq və yaxşı kofe — şəhərin dərin oxu üçün əlverişli
          guşələri. Kitabını götür, yerini seç, səhifələrə dal.
        </p>
      </section>

      {/* Məkan gridi */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {READING_VENUES.map((v) => (
          <article key={v.name} className="pl-card overflow-hidden sm:flex">
            {/* Örtük şəkli */}
            <div className="h-40 w-full shrink-0 sm:h-auto sm:w-44">
              <img
                src={v.image}
                alt={`${v.name} — ${v.region} oxu məkanı`}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>

            {/* Məlumat */}
            <div className="min-w-0 flex-1 p-4">
              <h3 className="text-[15px] font-semibold text-[var(--ink)]">{v.name}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-[var(--muted)]">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                {v.region}
              </p>
              <p className="mt-1.5 flex items-center gap-1.5">
                <Star
                  className="size-3.5 shrink-0 text-[var(--accent)]"
                  fill="currentColor"
                  aria-hidden="true"
                />
                <span className="text-[12.5px] font-bold text-[var(--ink)]">{v.rating}</span>
                <span className="text-[12px] text-[var(--muted)]">({v.reviews} rəy)</span>
              </p>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {v.tags.map((t) => (
                  <span key={t} className="tag">
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-3 flex flex-col gap-1.5 text-[12.5px] text-[var(--ink)]">
                <p className="flex items-center gap-2">
                  <Clock className="size-3.5 shrink-0 text-[var(--muted)]" aria-hidden="true" />
                  {v.hours}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="size-3.5 shrink-0 text-[var(--muted)]" aria-hidden="true" />
                  {v.phone}
                </p>
              </div>

              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(`${v.name} ${v.region}`)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-[12.5px] font-semibold text-[var(--accent-text)] hover:underline"
              >
                Yol xəritəsi
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
