'use client'

import { useState } from 'react'
import {
  Apple,
  BookOpen,
  Brain,
  Check,
  Crown,
  Dumbbell,
  Plus,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import { SectionHead, ViewHeader } from '@/components/prelife/view-shell'
import { useToast } from '@/hooks/use-toast'
import { SUB_MODULES, SUB_PACKAGES, type SubPackage } from '@/lib/data'

const MODULE_ICONS: Record<string, LucideIcon> = {
  idman: Dumbbell,
  qidalanma: Apple,
  psixologiya: Brain,
  kitablar: BookOpen,
}

export default function AbunelikView() {
  const { toast } = useToast()
  const [pkg, setPkg] = useState<SubPackage['id']>('pro')
  const [modules, setModules] = useState<Set<string>>(new Set())

  const selectedPkg = SUB_PACKAGES.find((p) => p.id === pkg) ?? SUB_PACKAGES[1]
  const total = Math.round(
    SUB_MODULES.reduce((sum, m) => (modules.has(m.id) ? sum + m.price : sum), 0) *
      selectedPkg.multiplier
  )

  const toggleModule = (id: string) => {
    setModules((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Abunəlik · Öz planını yığ"
        title="Abunəlik"
        sub="Öz planını yığ — istədiyin modulları seç"
      />

      {/* Öz planım */}
      <div className="pl-card flex items-start gap-4 p-5 sm:p-6">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] bg-[var(--accent)]/15"
          aria-hidden="true"
        >
          <Crown className="h-5 w-5 text-[var(--accent-text)]" />
        </div>
        <div className="min-w-0">
          <h2 className="text-[16px] font-semibold text-[var(--ink)]">Öz planım</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">
            Hazırda aktiv abunəliyin yoxdur — paket və modulları seç, cəmi avtomatik hesablansın.
          </p>
        </div>
      </div>

      {/* Paketlər */}
      <SectionHead eyebrow="Paketini seç" title="Abunəlik paketləri — Telebə, Pro, Plus" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {SUB_PACKAGES.map((p) => {
          const active = pkg === p.id
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPkg(p.id)}
              aria-pressed={active}
              className={`w-full rounded-[16px] border p-5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)]/8 shadow-[var(--shadow-1)]'
                  : 'border-[var(--line)] bg-[var(--raised)] hover:border-[var(--line-strong)]'
              }`}
            >
              <span className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                  {p.popular && (
                    <span className="mb-2 inline-flex rounded-full bg-[var(--accent)] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-[var(--accent-ink)]">
                      Populyar
                    </span>
                  )}
                  <span className="block text-[16px] font-semibold text-[var(--ink)]">
                    {p.name}
                  </span>
                  <span className="mt-1 block text-[12.5px] leading-relaxed text-[var(--muted)]">
                    {p.desc}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                    active ? 'border-[var(--accent)] bg-[var(--accent)]' : 'border-[var(--line-strong)]'
                  }`}
                >
                  {active && <span className="h-2 w-2 rounded-full bg-white" />}
                </span>
              </span>
              <span className="mt-4 flex items-center gap-1.5">
                {active && <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />}
                <span
                  className={
                    active
                      ? 'text-[12.5px] font-semibold text-[var(--accent-text)]'
                      : 'text-[12.5px] text-[var(--muted)]'
                  }
                >
                  {p.note}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      {/* Modullar */}
      <SectionHead eyebrow="Modulları seç" title="Hansı bölmələr abunə olsun?" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {SUB_MODULES.map((m) => {
          const active = modules.has(m.id)
          const Icon = MODULE_ICONS[m.id] ?? Sparkles
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => toggleModule(m.id)}
              aria-pressed={active}
              className={`group flex w-full items-center gap-3.5 rounded-[16px] border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)]/8'
                  : 'border-[var(--line)] bg-[var(--raised)] hover:border-[var(--line-strong)]'
              }`}
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--accent-text)]"
                aria-hidden="true"
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold text-[var(--ink)]">{m.name}</span>
                <span className="mt-0.5 block text-[12px] leading-relaxed text-[var(--muted)]">
                  {m.desc}
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-2">
                <span className="text-[15px] font-bold text-[var(--ink)]">
                  {m.price} ₼
                  <span className="ml-1 text-[11px] font-normal text-[var(--muted)]">/ay</span>
                </span>
                <span
                  aria-hidden="true"
                  className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'border-[var(--line-strong)] text-[var(--ink)] group-hover:border-[var(--accent)]'
                  }`}
                >
                  {active ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      {/* Yekun bar */}
      <div className="pl-card mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
            Aylıq cəmi
          </p>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
            <span className="text-4xl font-bold tracking-tight text-[var(--accent-text)]">
              {total} ₼
            </span>
            <span className="text-[12.5px] text-[var(--muted)]">/ay · {selectedPkg.name} paketi</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            toast({
              title: 'Abunəlik sistemi',
              description: 'Ödəniş sistemi tezliklə əlavə olunacaq — indiki funksiyalar açıqdır',
            })
          }
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--deep)] px-6 py-3 text-sm font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <Crown className="h-4 w-4" aria-hidden="true" />
          Abunəliyi aktivləşdir
        </button>
      </div>
    </div>
  )
}
