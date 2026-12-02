'use client'

import { useState } from 'react'
import { Calculator, Gift } from 'lucide-react'
import { ViewHeader } from '@/components/prelife/view-shell'
import { useToast } from '@/hooks/use-toast'
import { ACTIVE_MEAL_PLAN, NUTRITION_PLANS } from '@/lib/data'

const FILTERS = ['Hamısı', 'Sağlamlıq', 'Arıqlama', 'Kütlə', 'Vegan', 'Bol proteinli']

export default function QidaPlanlariView() {
  const { toast } = useToast()
  const [filter, setFilter] = useState('Hamısı')

  const plans = NUTRITION_PLANS.filter((p) => filter === 'Hamısı' || p.kind === filter)
  const showFree = filter === 'Hamısı' || filter === 'Sağlamlıq'

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Diet · Planlar"
        title="Qida Planları"
        sub="Nutrisioloq tərtibli həftəlik proqramlar"
        right={
          <>
            <button
              type="button"
              onClick={() => toast({ title: 'Kalkulyator tezliklə' })}
              className="flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-4 py-2 text-[14px] font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              Kaloriya hesabla
            </button>
            <button
              type="button"
              onClick={() => toast({ title: 'Birinci həftə pulsuz — qeydiyyat tezliklə' })}
              className="flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-4 py-2 text-[14px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
            >
              <Gift className="h-4 w-4" aria-hidden="true" />
              İlk qida planı bizdən
            </button>
          </>
        }
      />

      {/* Promo kartı */}
      <div className="pl-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <h2 className="text-lg font-semibold tracking-tight">Plan seç, menyunu alın</h2>
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-[var(--muted)]">
              Nutrisioloq tərtibli qida planları — kaloriya, zülal və makro nisbətləri hesablanmış.
              Qeydiyyat və birinci həftə pulsuzdur — kart tələb olunmur.
            </p>
          </div>
          <button
            type="button"
            onClick={() => toast({ title: 'Şəxsi proqram sifarişi tezliklə aktiv olacaq' })}
            className="rounded-full bg-[var(--deep)] px-5 py-2.5 text-[14px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
          >
            Şəxsi proqramını al
          </button>
        </div>
      </div>

      {/* Filtr çipləri */}
      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            className="filter"
            data-active={filter === f}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Plan grid */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Xüsusi: Balanslı Başlanğıc (pulsuz həftə) */}
        {showFree && (
          <div className="pl-card flex flex-col p-5">
            <span className="self-start rounded-full bg-[#5B6947] px-2.5 py-1 text-[11.5px] font-bold text-white">
              Pulsuz həftə
            </span>
            <p className="mt-3 text-[16px] font-semibold">{ACTIVE_MEAL_PLAN.name}</p>
            <p className="mt-0.5 text-[13.5px] text-[var(--muted)]">Sağlamlıq · 7 gün</p>
            <p className="mt-2.5 text-lg font-bold text-[var(--accent-text)]">
              {ACTIVE_MEAL_PLAN.kcalTarget} kkal
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="tag">P · 120q</span>
              <span className="tag">K · 230q</span>
              <span className="tag">Y · 65q</span>
            </div>
            <p className="mt-3 text-[14px] font-semibold">Pulsuz həftə</p>
            <button
              type="button"
              onClick={() =>
                toast({ title: 'Balanslı Başlanğıc menyusu: 4 yemək · 1840 kkal' })
              }
              className="mt-4 self-start rounded-full border border-[var(--line-strong)] px-4 py-2 text-[14px] font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
            >
              Menyuya bax
            </button>
          </div>
        )}

        {plans.map((p) => (
          <div key={p.name} className="pl-card flex flex-col p-5">
            {p.badge && (
              <span
                className={`self-start rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
                  p.badge === 'Hit'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[#5B6947] text-white'
                }`}
              >
                {p.badge}
              </span>
            )}
            <p className={`text-[16px] font-semibold ${p.badge ? 'mt-3' : ''}`}>{p.name}</p>
            <p className="mt-0.5 text-[13.5px] text-[var(--muted)]">
              {p.kind} · {p.days}
            </p>
            <p className="mt-2.5 text-lg font-bold text-[var(--accent-text)]">{p.kcal} kkal</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {p.macros.map((m) => (
                <span key={m.label} className="tag">
                  {m.label} · {m.value}
                </span>
              ))}
            </div>
            <p className="mt-3 text-[14px] font-semibold">{p.price}</p>
            <button
              type="button"
              onClick={() => toast({ title: `${p.name} menyusu tezliklə` })}
              className="mt-4 self-start rounded-full border border-[var(--line-strong)] px-4 py-2 text-[14px] font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
            >
              Menyuya bax
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
