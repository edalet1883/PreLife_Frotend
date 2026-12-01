'use client'

import { BookOpen, Clock, UserRound } from 'lucide-react'
import { ViewHeader } from '@/components/prelife/view-shell'
import { READING_CIRCLES } from '@/lib/data'
import { useToast } from '@/hooks/use-toast'

export default function OxDaireleriView() {
  const { toast } = useToast()

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Library · Dairələr"
        title="Oxu Dairələri"
        sub="Həftəlik görüşlərlə birgə oxu"
      />

      {/* Promo kart */}
      <section className="pl-card p-5 sm:p-6">
        <p className="pl-eyebrow">
          <i aria-hidden="true" />
          Dairəyə qoşul
        </p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
          Oxu dairələri — həftəlik görüşlərlə
        </h2>
        <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-[var(--muted)]">
          Eyni kitabı oxuyan insanlarla bir masanın ətrafında — moderatorun rəhbərliyi ilə həftəlik
          müzakirələr, ortaq oxu tempi və səhifə arxası söhbətlər.
        </p>
      </section>

      {/* Dairə gridi */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {READING_CIRCLES.map((c) => {
          const pct = Math.round((c.members / c.capacity) * 100)
          return (
            <article key={c.name} className="pl-card flex flex-col p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-[15px] font-semibold text-[var(--ink)]">{c.name}</h3>
                {/* Qeyd: .tag unlayered css utiliti-ləri üstələdiyi üçün rənglər inline verilib */}
                <span
                  className="tag inline-flex items-center gap-1.5"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--accent) 50%, transparent)',
                    color: 'var(--accent-text)',
                  }}
                >
                  <BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
                  {c.book}
                </span>
              </div>

              <p className="mt-2 text-[13px] leading-relaxed text-[var(--muted)]">{c.desc}</p>

              <div className="mt-4 flex flex-col gap-2 text-[12.5px] text-[var(--ink)]">
                <p className="flex items-center gap-2">
                  <Clock className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
                  {c.schedule}
                </p>
                <p className="flex items-center gap-2">
                  <UserRound className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
                  Moderator: {c.moderator}
                </p>
              </div>

              {/* Üzvlük barı */}
              <div className="mt-4">
                <div className="flex items-center justify-between">
                  <p className="text-[12px] font-semibold text-[var(--muted)]">
                    {c.members} / {c.capacity} üzv
                  </p>
                  <p className="text-[12px] font-semibold text-[var(--accent-text)]">
                    {c.capacity - c.members} yer qalıb
                  </p>
                </div>
                <div
                  className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--tint)]"
                  role="progressbar"
                  aria-label={`${c.name} üzv tutumu`}
                  aria-valuemin={0}
                  aria-valuemax={c.capacity}
                  aria-valuenow={c.members}
                >
                  <div
                    className="h-full rounded-full bg-[var(--accent)]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => toast({ title: c.name, description: 'Dairəyə qoşulmaq tezliklə' })}
                className="mt-5 inline-flex w-full items-center justify-center self-start rounded-full bg-[var(--deep)] px-5 py-2 text-[13px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90 sm:w-auto"
              >
                Qoşul
              </button>
            </article>
          )
        })}
      </div>
    </div>
  )
}
