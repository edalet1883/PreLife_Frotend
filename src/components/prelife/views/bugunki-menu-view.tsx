'use client'

import { useMemo, useState } from 'react'
import {
  Check, ChevronRight, Circle, CircleCheck, Clock, Droplets, Flame, Star, Timer,
} from 'lucide-react'
import { ViewHeader, SectionHead, TipNote } from '@/components/prelife/view-shell'
import { useToast } from '@/hooks/use-toast'
import { ACTIVE_MEAL_PLAN, MEAL_WINDOWS, RECIPES } from '@/lib/data'
import { usePreLife, type ViewId } from '@/lib/store'
import { cn } from '@/lib/utils'

const TOTAL_KCAL = ACTIVE_MEAL_PLAN.meals.reduce((s, m) => s + m.kcal, 0) // 1840

const MOOD_ROWS: { key: 'mood' | 'energy' | 'sleep'; label: string }[] = [
  { key: 'mood', label: 'Əhval' },
  { key: 'energy', label: 'Enerji' },
  { key: 'sleep', label: 'Yuxu' },
]

/** Saata görə aktiv pəncərə (23:00–05:00 gecəyə sarı qatlanır) */
function currentWindowKey(hour: number): string {
  for (const w of MEAL_WINDOWS) {
    if (w.key === 'gece') {
      if (hour >= w.from || hour < w.to) return w.key
    } else if (hour >= w.from && hour < w.to) {
      return w.key
    }
  }
  return MEAL_WINDOWS[0].key
}

/** Pəncərə aralığını "05:00 – 11:00" kimi göstər */
function fmtRange(from: number, to: number): string {
  const f = `${String(Math.floor(from)).padStart(2, '0')}:${from % 1 ? '30' : '00'}`
  const t = `${String(Math.floor(to)).padStart(2, '0')}:${to % 1 ? '30' : '00'}`
  return `${f} – ${t}`
}

export default function BugunkiMenuView() {
  const { toast } = useToast()
  const water = usePreLife((s) => s.water)
  const addWater = usePreLife((s) => s.addWater)
  const eaten = usePreLife((s) => s.eaten)
  const toggleMeal = usePreLife((s) => s.toggleMeal)
  const mood = usePreLife((s) => s.mood)
  const setMood = usePreLife((s) => s.setMood)
  const dailyNote = usePreLife((s) => s.dailyNote)
  const setDailyNote = usePreLife((s) => s.setDailyNote)
  const setView = usePreLife((s) => s.setView)

  const nowKey = useMemo(() => currentWindowKey(new Date().getHours()), [])
  const [selKey, setSelKey] = useState(nowKey)
  const sel = MEAL_WINDOWS.find((w) => w.key === selKey) ?? MEAL_WINDOWS[0]
  const recipe = RECIPES.find((r) => r.name === sel.recipeName)

  const eatenKcal = ACTIVE_MEAL_PLAN.meals.reduce(
    (sum, m, i) => (eaten[String(i)] ? sum + m.kcal : sum),
    0,
  )
  const pct = Math.round((eatenKcal / TOTAL_KCAL) * 100)
  const waterPct = Math.min(100, Math.round((water / 2000) * 100))

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Diet · Bugünkü dövrə"
        title="Bugünkü Menyu"
        sub="Saatına görə aktiv pəncərə — su, əhval, gündəlik bir yerdə"
      />

      {/* ==== Saata görə pəncərə ==== */}
      <section className="pl-card p-5 sm:p-6" aria-label="Saatına görə menyu">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="pl-eyebrow">
            <i aria-hidden="true" />
            İndi hansı pəncərədəsən
          </p>
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--accent-text)]">
            <Clock className="size-3.5" aria-hidden="true" />
            {fmtRange(sel.from, sel.to)}
            {selKey === nowKey && <span className="tag border-[var(--accent)] text-[var(--accent-text)]">indi</span>}
          </p>
        </div>

        {/* Pəncərə çipləri */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {MEAL_WINDOWS.map((w) => (
            <button
              key={w.key}
              type="button"
              className="filter"
              data-active={selKey === w.key}
              onClick={() => setSelKey(w.key)}
              aria-pressed={selKey === w.key}
            >
              {w.label}
              {w.key === nowKey && ' · indi'}
            </button>
          ))}
        </div>

        {/* Aktiv pəncərənin yeməyi */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-semibold tracking-tight">{sel.meal}</h2>
          <span className="tag">{sel.recipeName}</span>
        </div>
        <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-[var(--muted)]">{sel.hint}</p>
      </section>

      {/* ==== Bugünkü dövrə kartı ==== */}
      <SectionHead eyebrow="Bugünkü dövrə" title="Aktiv planının bu gününkü dövrəsi" />

      <div className="pl-card p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold tracking-tight">{ACTIVE_MEAL_PLAN.name}</h2>
          <p className="text-[14px] text-[var(--muted)]">
            {ACTIVE_MEAL_PLAN.kind} · {ACTIVE_MEAL_PLAN.kcalTarget} kkal / gün
          </p>
        </div>

        {/* YEYİLİB progress */}
        <div className="mt-5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[14px] font-semibold">
              Yeyilib: <span className="text-[var(--accent-text)]">{eatenKcal}</span> / {TOTAL_KCAL} kkal
            </p>
            <p className="text-[14px] font-semibold text-[var(--muted)]">{pct}%</p>
          </div>
          <div className="mt-2 h-2 rounded-full bg-[var(--tint)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Yemək siyahısı */}
        <div className="mt-5 flex flex-col gap-2.5">
          {ACTIVE_MEAL_PLAN.meals.map((m, i) => {
            const isEaten = Boolean(eaten[String(i)])
            return (
              <button
                key={m.name}
                type="button"
                aria-pressed={isEaten}
                onClick={() => toggleMeal(i)}
                className={`flex w-full items-center gap-3 rounded-[14px] border px-4 py-3 text-left transition-colors ${
                  isEaten
                    ? 'border-[var(--accent)] bg-[var(--accent)]/8'
                    : 'border-[var(--line)] hover:border-[var(--line-strong)]'
                }`}
              >
                {isEaten ? (
                  <CircleCheck className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-[var(--muted)]" aria-hidden="true" />
                )}
                <span className="flex shrink-0 flex-col">
                  <span className="text-[15px] font-semibold">{m.name}</span>
                  <span className="text-[13px] text-[var(--muted)]">{m.kcal} kkal</span>
                </span>
                <span className="ml-auto min-w-0 text-right text-[13.5px] text-[var(--muted)]">{m.desc}</span>
                {isEaten && <Check className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />}
              </button>
            )
          })}
        </div>

        {/* Yeyilən sətri */}
        <p className="mt-4 text-[14px] text-[var(--muted)]">
          Yeyilən: <span className="font-bold text-[var(--accent-text)]">{eatenKcal}</span> / {TOTAL_KCAL} kkal —
          qalan: <span className="font-bold text-[var(--ink)]">{TOTAL_KCAL - eatenKcal}</span> kkal
        </p>

        {/* Su izləyici alt-kartı */}
        <div className="mt-4 rounded-[16px] bg-[var(--tint)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[15px] font-semibold">Su izləyici</p>
            <p className="text-[16px] font-bold">{(water / 1000).toFixed(1)} / 2.0 L</p>
          </div>
          <div className="mt-3 h-2 rounded-full bg-[var(--bg)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${waterPct}%` }}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] text-[var(--muted)]">Hədəf: 2 L · stəkan başına 250 ml</p>
            <button
              type="button"
              onClick={() => {
                addWater()
                toast({ title: 'Bir stəkan su əlavə edildi — 250 ml' })
              }}
              className="flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-4 py-1.5 text-[13.5px] font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
            >
              <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
              Su iç
            </button>
          </div>
        </div>
      </div>

      {/* ==== Seçilmiş pəncərənin resepti — şəkilli ==== */}
      <SectionHead
        eyebrow="Hazırlaş"
        title={selKey === nowKey ? 'İndi bişiriləcək yemək' : `${sel.meal} üçün resept`}
      />

      {recipe ? (
        <article className="pl-card grid grid-cols-1 overflow-hidden p-0 sm:grid-cols-[1fr_minmax(260px,340px)]">
          {/* Şəkil sağ tərəfdə, məlumat solda */}
          <div className="relative aspect-[4/3] sm:order-2 sm:aspect-auto sm:h-full sm:min-h-[220px]">
            <img
              src={recipe.image}
              alt={recipe.name}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
            {recipe.badge && (
              <span className="absolute left-3 top-3 rounded-full bg-[var(--accent)] px-2.5 py-1 text-[12px] font-bold text-[var(--accent-ink)]">
                {recipe.badge}
              </span>
            )}
          </div>
          <div className="flex flex-col p-5 sm:order-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="tag border-[var(--accent)] text-[var(--accent-text)]">{sel.meal}</span>
              <span className="tag">{recipe.cat}</span>
            </div>
            <h3 className="mt-2.5 text-[18px] font-semibold text-[var(--ink)]">{recipe.name}</h3>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-[var(--muted)]">
              <span className="flex items-center gap-1.5 font-semibold text-[var(--accent-text)]">
                <Flame className="size-4" aria-hidden="true" />
                {recipe.kcal} kkal
              </span>
              <span className="flex items-center gap-1.5">
                <Timer className="size-4" aria-hidden="true" />
                {recipe.time} dəq
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="size-4" aria-hidden="true" />
                {recipe.level}
              </span>
            </div>
            <p className="mt-3 text-[14px] leading-relaxed text-[var(--muted)]">
              {sel.hint} Bu pəncərə üçün ideal seçim — enerji dalğasını sabit saxlayır.
            </p>
            <button
              type="button"
              onClick={() => setView('reseptler' as ViewId)}
              className="mt-auto inline-flex items-center gap-1.5 self-start rounded-full border border-[var(--line-strong)] px-4 py-2 text-[13.5px] font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
            >
              Bütün reseptlər
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </article>
      ) : (
        <div className="rounded-[16px] bg-[var(--tint)] p-5 text-center text-[14px] text-[var(--muted)]">
          Bu pəncərə üçün resept hazırlanır.
        </div>
      )}

      {/* ==== Əhvalını izlə ==== */}
      <SectionHead eyebrow="Əhvalını izlə" title="Əhval, enerji və yuxu — gündəlik şkalada" />

      <div className={cn('grid gap-3 sm:grid-cols-3')}>
        {MOOD_ROWS.map((row) => {
          const val = mood[row.key]
          return (
            <div key={row.key} className="flex flex-col gap-2">
              <p className="text-[13px] font-semibold text-[var(--muted)]">{row.label}</p>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`${row.label}: ${n} ulduz`}
                    onClick={() => setMood(row.key, val === n ? 0 : n)}
                    className="rounded-full p-0.5 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        n <= val
                          ? 'fill-[var(--accent)] text-[var(--accent)]'
                          : 'text-[var(--muted)]'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Gündəlik qeyd */}
      <div className="mt-4 flex flex-col items-start gap-3">
        <textarea
          value={dailyNote}
          onChange={(e) => setDailyNote(e.target.value)}
          placeholder="Bu gün necə oldun? Qeydini yaz..."
          aria-label="Gündəlik qeyd"
          className="min-h-[90px] w-full rounded-[14px] border border-[var(--line-strong)] bg-[var(--bg)] p-3.5 text-sm outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
        />
        <button
          type="button"
          onClick={() => toast({ title: 'Gündəlik qeyd yadda saxlanıldı' })}
          className="rounded-[14px] bg-[var(--deep)] px-5 py-2.5 text-sm font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
        >
          Yadda saxla
        </button>
      </div>

      <TipNote>
        Pəncərələr saatınla avtomatik dəyişir: səhər açanda səhər yeməyi, axşam açanda şam
        resepti göstərilir. İstəsən çiplərlə başqa pəncərəyə bax.
      </TipNote>
    </div>
  )
}
