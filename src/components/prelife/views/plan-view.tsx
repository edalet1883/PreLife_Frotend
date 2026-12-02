'use client'

import { CalendarDays, Check, CircleCheck, Flame, Lightbulb, RotateCcw, Timer } from 'lucide-react'
import { ViewHeader, TipNote } from '@/components/prelife/view-shell'
import { ExerciseVideo } from '@/components/prelife/exercise-video'
import { WEEK_PLAN, todayDayIndex, formatAzDate } from '@/lib/data'
import { usePreLife } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { useMounted } from '@/hooks/use-mounted'
import { cn } from '@/lib/utils'

/** '10 təkrar' → 10, '45 san' → 45, '10 dəq' → 10 */
function repNumber(reps: string): number {
  const m = reps.match(/\d+/)
  return m ? Number(m[0]) : 0
}

/** '10 təkrar' → 'təkrar', '45 san' → 'san', '10 dəq' → 'dəq' */
function repUnit(reps: string): string {
  return reps.replace(/^\d+\s*/, '')
}

/** '3×10 təkrar' → 3 (set sayı) */
function firstNumber(s: string): number {
  const m = s.match(/\d+/)
  return m ? Number(m[0]) : 0
}

export default function PlanView() {
  const { dayIdx, setDayIdx, sets, toggleSet, resetDay } = usePreLife()
  const { toast } = useToast()

  const day = WEEK_PLAN[dayIdx]
  const mounted = useMounted()
  const today = mounted ? todayDayIndex() : -1

  // --- Seçilmiş gün üzrə hesablamalar ---
  const doneSetsOf = (ei: number): number => {
    let n = 0
    for (let s = 0; s < day.exercises[ei].sets; s++) {
      if (sets[`${dayIdx}-${ei}-${s}`]) n += 1
    }
    return n
  }

  let doneCount = 0
  let totalSets = 0
  let totalReps = 0
  const exComplete: boolean[] = []
  day.exercises.forEach((ex, ei) => {
    const done = doneSetsOf(ei)
    doneCount += done
    totalSets += ex.sets
    totalReps += ex.sets * (repUnit(ex.reps) === 'təkrar' ? repNumber(ex.reps) : 0)
    exComplete.push(ex.sets > 0 && done === ex.sets)
  })
  const percent = totalSets > 0 ? Math.round((doneCount / totalSets) * 100) : 0
  const exIndexByName = new Map(day.exercises.map((ex, i) => [ex.name, i] as const))

  const handleReset = () => {
    resetDay(dayIdx)
    toast({ title: 'Günün irəliləyişi sıfırlandı' })
  }

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Gym · İdman planı"
        title="İdman Planı"
        sub="Şəxsi həftəlik məşq proqramın"
        right={
          <span className="tag inline-flex h-9 items-center gap-2 bg-[var(--raised)] px-3.5 text-xs font-medium">
            <CalendarDays className="size-3.5 text-[var(--accent-text)]" aria-hidden="true" />
            {mounted ? formatAzDate() : '···'}
          </span>
        }
      />

      {/* Gün seçici */}
      <nav className="mb-5 flex gap-2 overflow-x-auto no-scrollbar pb-1" aria-label="Həftə günü seçimi">
        {WEEK_PLAN.map((d, i) => (
          <button
            key={d.full}
            type="button"
            className="filter inline-flex items-center"
            aria-pressed={i === dayIdx}
            data-active={i === dayIdx}
            title={d.full}
            onClick={() => setDayIdx(i)}
          >
            {i === today && (
              <span
                aria-hidden="true"
                className={cn(
                  'mr-1 inline-block h-1.5 w-1.5 rounded-full',
                  i === dayIdx ? 'bg-[var(--deep-ink)]' : 'bg-[var(--accent)]'
                )}
              />
            )}
            <span>{d.day}</span>
          </button>
        ))}
      </nav>

      <div className="grid gap-5 lg:grid-cols-[minmax(300px,340px)_1fr]">
        {/* SOL — günün xülasəsi */}
        <aside className="pl-card p-5 lg:sticky lg:top-6 lg:self-start">
          <div className="flex items-start justify-between gap-3">
            <p className="pl-eyebrow">
              <i aria-hidden="true" />
              {day.banner}
            </p>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Günün irəliləyişini sıfırla"
              title="Günün irəliləyişini sıfırla"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
            </button>
          </div>

          <h2 className="pl-display mt-2" style={{ fontSize: '1.6rem' }}>
            {day.label}
          </h2>
          <p className="text-[14px] text-[var(--muted)]">{day.sub}</p>

          {/* İrəliləyiş */}
          <div className="mt-4">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[14px] font-semibold">
                {doneCount}/{totalSets} set tamamlandı
              </p>
              <p className="text-[14px] font-bold text-[var(--accent-text)]">{percent}%</p>
            </div>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--tint)]"
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${day.label} — set irəliləyişi`}
            >
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>

          {/* Qrup siyahısı */}
          <div className="mt-5 space-y-4">
            {day.groups.map((g) => (
              <div key={g.group}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[14.5px] font-semibold">{g.group}</p>
                  <p className="text-[12.5px] text-[var(--muted)]">
                    {g.items.length} hərəkət × {firstNumber(g.items[0].sr)} set
                  </p>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {g.items.map((it) => {
                    const ei = exIndexByName.get(it.name)
                    const complete = ei !== undefined && exComplete[ei]
                    return (
                      <li key={it.name} className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-2 text-[14px]">
                          <CircleCheck
                            aria-hidden="true"
                            className={cn(
                              'size-3.5 shrink-0',
                              complete ? 'text-[var(--accent)]' : 'text-[var(--muted)] opacity-40'
                            )}
                          />
                          <span className="truncate">{it.name}</span>
                        </span>
                        <span className="shrink-0 text-[13px] font-semibold text-[var(--muted)]">{it.sr}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>

          {/* Stat kartları */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-[14px] bg-[var(--tint)] p-3 text-center">
              <p className="text-2xl font-bold text-[var(--accent-text)]">{day.exercises.length}</p>
              <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Hərəkət</p>
            </div>
            <div className="rounded-[14px] bg-[var(--tint)] p-3 text-center">
              <p className="text-2xl font-bold text-[var(--accent-text)]">{totalSets}</p>
              <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Set</p>
            </div>
            <div className="rounded-[14px] bg-[var(--tint)] p-3 text-center">
              <p className="text-2xl font-bold text-[var(--accent-text)]">{totalReps > 0 ? totalReps : '—'}</p>
              <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Təkrar</p>
            </div>
          </div>

          <TipNote>{day.note}</TipNote>
        </aside>

        {/* SAĞ — hərəkətlər */}
        <section className="min-w-0">
          <div className="flex items-start gap-2.5 rounded-[var(--r-md)] bg-[var(--accent)]/10 px-4 py-3">
            <Flame className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <p className="text-[14px] font-medium leading-relaxed text-[var(--accent-text)]">{day.info}</p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {day.exercises.map((ex, ei) => {
              const allDone = exComplete[ei]
              return (
                <article key={`${ei}-${ex.name}`} className="pl-card overflow-hidden">
                  {/* Video sahəsi — düzgün oynatma (klik: oynat/dayandır, səs, tam ekran) */}
                  <div className="relative">
                    <ExerciseVideo src={ex.video} name={ex.name} label={ex.group} />
                    {allDone && (
                      <span className="absolute right-2.5 top-2.5 z-20 inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-2.5 py-1 text-[12px] font-semibold text-[var(--accent-ink)]">
                        <Check className="size-3" aria-hidden="true" />
                        Tamamlandı
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-[16px] font-semibold leading-snug">{ex.name}</h3>
                      <div className="shrink-0 text-right">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">Çəki</p>
                        <p className="text-sm font-semibold">{ex.weight}</p>
                      </div>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-[var(--muted)]">
                      <Timer className="size-3" aria-hidden="true" />
                      Dinclik: {ex.rest} san
                    </p>

                    {/* Set sətri */}
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-[14px] bg-[var(--tint)] px-3 py-2.5">
                      <p className="text-sm font-semibold">
                        {ex.sets} set × {repNumber(ex.reps)} {repUnit(ex.reps)}
                      </p>
                      <div className="flex gap-1.5">
                        {Array.from({ length: ex.sets }, (_, si) => {
                          const on = Boolean(sets[`${dayIdx}-${ei}-${si}`])
                          return (
                            <button
                              key={si}
                              type="button"
                              aria-pressed={on}
                              aria-label={`Set ${si + 1} açıq`}
                              onClick={() => toggleSet(dayIdx, ei, si)}
                              className={cn(
                                'flex h-7 w-7 items-center justify-center rounded-full border text-[13px] font-bold transition-colors',
                                on
                                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                                  : 'border-[var(--line-strong)] hover:border-[var(--accent)]'
                              )}
                            >
                              {on ? <Check className="size-3" aria-hidden="true" /> : si + 1}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <p className="mt-3 flex items-start gap-2 border-t border-[var(--line)] pt-3 text-[13.5px] leading-relaxed text-[var(--muted)]">
                      <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                      <span>{ex.tip}</span>
                    </p>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}
