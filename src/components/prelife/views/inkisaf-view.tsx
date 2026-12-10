'use client'

import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Scale, Trash2 } from 'lucide-react'
import { ViewHeader, TipNote } from '@/components/prelife/view-shell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { useMounted } from '@/hooks/use-mounted'
import { usePreLife } from '@/lib/store'
import {
  buildPlaceholderLogs,
  recentDates,
  isoDate,
  type DailyLogRow,
} from '@/lib/data'
import { cn } from '@/lib/utils'

/** '2026-11-16' → '16.11' */
function shortDate(date: string): string {
  return date.slice(8) + '.' + date.slice(5, 7)
}

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--raised)',
  border: '1px solid var(--line)',
  borderRadius: 12,
  fontSize: 12,
  color: 'var(--ink)',
  boxShadow: 'var(--shadow-2)',
}

/** '76,8' → 76.8; boş → null; xəta → 'err' */
function parseField(v: string): number | null | 'err' {
  if (v.trim() === '') return null
  const n = Number(v.replace(',', '.'))
  if (!Number.isFinite(n) || n < 0) return 'err'
  return n
}

/** Sol kart — gündəlik qeyd formu (tarix dəyişəndə key ilə sıfırlanır) */
function LogForm({
  rec,
  onSave,
  onDelete,
}: {
  rec?: DailyLogRow
  onSave: (v: { weightKg: number | null; cardioMin: number | null; sleepH: number | null }) => void
  onDelete: () => void
}) {
  const { toast } = useToast()
  const [weight, setWeight] = useState(rec?.weightKg != null ? String(rec.weightKg) : '')
  const [cardio, setCardio] = useState(rec?.cardioMin != null ? String(rec.cardioMin) : '')
  const [sleep, setSleep] = useState(rec?.sleepH != null ? String(rec.sleepH) : '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const w = parseField(weight)
    const c = parseField(cardio)
    const s = parseField(sleep)
    if (w === 'err' || c === 'err' || s === 'err') {
      toast({ title: 'Rəqəmləri yoxla', description: 'Çəki, kardio və yuxu müsbət ədəd olmalıdır.' })
      return
    }
    if (w === null && c === null && s === null) {
      toast({ title: 'Ən azı bir dəyər yaz', description: 'Çəki, kardio və ya yuxu sahələrindən birini doldur.' })
      return
    }
    onSave({ weightKg: w, cardioMin: c === null ? null : Math.round(c), sleepH: s })
  }

  return (
    <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
      <div>
        <Label htmlFor="inkisaf-weight" className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
          Çəki
        </Label>
        <div className="relative mt-1.5">
          <Input
            id="inkisaf-weight"
            type="number"
            step="0.1"
            min="0"
            inputMode="decimal"
            placeholder="76.8"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="pr-11"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold text-[var(--muted)]">
            kq
          </span>
        </div>
      </div>

      <div>
        <Label htmlFor="inkisaf-cardio" className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
          Əlavə kardio
        </Label>
        <div className="relative mt-1.5">
          <Input
            id="inkisaf-cardio"
            type="number"
            step="1"
            min="0"
            inputMode="numeric"
            placeholder="20"
            value={cardio}
            onChange={(e) => setCardio(e.target.value)}
            className="pr-11"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold text-[var(--muted)]">
            dəq
          </span>
        </div>
      </div>

      <div>
        <Label htmlFor="inkisaf-sleep" className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
          Yuxu
        </Label>
        <div className="relative mt-1.5">
          <Input
            id="inkisaf-sleep"
            type="number"
            step="0.5"
            min="0"
            inputMode="decimal"
            placeholder="8"
            value={sleep}
            onChange={(e) => setSleep(e.target.value)}
            className="pr-14"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold text-[var(--muted)]">
            saat
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <Button type="submit" className="flex-1 rounded-[var(--r-md)] font-semibold">
          {rec ? 'Qeydi yenilə' : 'Yadda saxla'}
        </Button>
        {rec && (
          <Button
            type="button"
            variant="outline"
            onClick={onDelete}
            className="rounded-[var(--r-md)] font-semibold hover:border-[var(--alert)] hover:text-[var(--alert)]"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Qeydi sil
          </Button>
        )}
      </div>
    </form>
  )
}

/** Hədəfə doğru irəliləyiş kartı — hədəf qoyulanda görünür.
 *  Yaşıl = hədəfə yaxınlaşır, qırmızı = uzaqlaşır. */
function GoalCard({
  firstW,
  lastW,
}: {
  firstW: number | null
  lastW: number | null
}) {
  const { toast } = useToast()
  const weightGoal = usePreLife((s) => s.weightGoal)
  const setWeightGoal = usePreLife((s) => s.setWeightGoal)
  const [val, setVal] = useState(weightGoal != null ? String(weightGoal) : '')

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    const n = Number(val.replace(',', '.'))
    if (!Number.isFinite(n) || n <= 0) {
      toast({ title: 'Hədəfi yoxla', description: 'Müsbət bir çəki dəyəri yaz — məsələn 72' })
      return
    }
    setWeightGoal(Math.round(n * 10) / 10)
    toast({ title: 'Çəki hədəfi yadda saxlanıldı', description: `${Math.round(n * 10) / 10} kq — statistika artıq hədəfə görə rənglənir` })
  }

  const clear = () => {
    setWeightGoal(null)
    setVal('')
    toast({ title: 'Çəki hədəfi silindi' })
  }

  // Hədəfə status (yalnız hər iki çəki varsa)
  const dist0 = firstW != null && weightGoal != null ? Math.abs(firstW - weightGoal) : null
  const dist1 = lastW != null && weightGoal != null ? Math.abs(lastW - weightGoal) : null
  const approaching = dist0 != null && dist1 != null ? dist1 < dist0 : null
  const atGoal = lastW != null && weightGoal != null && Math.abs(lastW - weightGoal) < 0.05

  const remaining = lastW != null && weightGoal != null ? Math.abs(lastW - weightGoal) : null
  const progress =
    dist0 != null && remaining != null
      ? dist0 < 0.05
        ? (atGoal ? 100 : 0)
        : Math.max(0, Math.min(100, (1 - remaining / dist0) * 100))
      : null

  const trendColor = approaching == null ? 'text-[var(--muted)]' : approaching ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
  const barColor = approaching == null ? 'var(--accent)' : approaching ? '#059669' : '#dc2626'

  return (
    <div className="mt-4 rounded-[16px] border border-[var(--line)] bg-[var(--tint)] p-4">
      <div className="flex items-center gap-2">
        <Scale className="size-4 text-[var(--accent-text)]" aria-hidden="true" />
        <p className="text-[15px] font-semibold">Çəki hədəfi</p>
      </div>

      {weightGoal == null ? (
        <form className="mt-3" onSubmit={save}>
          <Label htmlFor="weight-goal" className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
            Hədəf çəki (kq)
          </Label>
          <div className="mt-1.5 flex gap-2">
            <Input
              id="weight-goal"
              type="number"
              step="0.1"
              min="0"
              inputMode="decimal"
              placeholder="72"
              value={val}
              onChange={(e) => setVal(e.target.value)}
              className="max-w-[140px]"
            />
            <Button type="submit" className="rounded-[var(--r-md)] font-semibold">
              Hədəf qoy
            </Button>
          </div>
          <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--muted)]">
            Hədəf qoyduqdan sonra çəki dəyişimi hədəfə yaxınlaşanda yaşıl, uzaqlaşanda qırmızı rəngdə göstərilir.
          </p>
        </form>
      ) : (
        <div className="mt-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-[14px]">
              Hədəf: <span className="text-[16px] font-bold text-[var(--accent-text)]">{weightGoal.toFixed(1)} kq</span>
            </p>
            <button
              type="button"
              onClick={clear}
              className="flex items-center gap-1 rounded-full border border-[var(--line-strong)] px-2.5 py-1 text-[12px] font-semibold text-[var(--muted)] transition-colors hover:border-[var(--alert)] hover:text-[var(--alert)]"
            >
              <Trash2 className="size-3" aria-hidden="true" />
              Sil
            </button>
          </div>

          {remaining != null && (
            <>
              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <p className="text-[13px] text-[var(--muted)]">
                  {atGoal ? 'Hədəfə çatdın!' : `Hədəfə qalıq: ${remaining.toFixed(1)} kq`}
                </p>
                <p className={cn('text-[13px] font-bold', trendColor)}>
                  {approaching == null ? '—' : approaching ? 'yaxınlaşır' : 'uzaqlaşır'}
                </p>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--bg)]">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${progress ?? 0}%`, backgroundColor: barColor }}
                />
              </div>
              <p className="mt-1.5 text-[12px] text-[var(--muted)]">{Math.round(progress ?? 0)}% tamamlandı</p>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default function InkisafView() {
  const { toast } = useToast()
  const mounted = useMounted()
  const [range, setRange] = useState<7 | 14>(14)
  const [date, setDate] = useState<string | null>(null)
  /** İstifadəçinin yerli dəyişiklikləri (statik placeholder üzərinə) */
  const [overrides, setOverrides] = useState<Record<string, DailyLogRow | null>>({})

  const todayStr = mounted ? isoDate() : ''
  const effectiveDate = date ?? todayStr

  // Statik placeholder qeydlər — serverə ehtiyac yoxdur
  const baseLogs = useMemo(() => (mounted ? buildPlaceholderLogs(recentDates(30)) : []), [mounted])
  const logs = useMemo(() => {
    const map = new Map(baseLogs.map((l) => [l.date, l] as const))
    for (const [d, v] of Object.entries(overrides)) {
      if (v === null) map.delete(d)
      else map.set(d, v)
    }
    return [...map.values()].sort((a, b) => a.date.localeCompare(b.date))
  }, [baseLogs, overrides])

  const days = useMemo(() => (mounted ? recentDates(range) : []), [mounted, range])
  const rec = logs.find((l) => l.date === effectiveDate)

  const chartData = useMemo(() => {
    const byDate = new Map(logs.map((l) => [l.date, l] as const))
    return days.map((d) => {
      const r = byDate.get(d)
      return {
        short: shortDate(d),
        weightKg: r?.weightKg ?? null,
        sleepH: r?.sleepH ?? null,
        cardioMin: r?.cardioMin ?? null,
      }
    })
  }, [logs, days])

  // --- Dövr üzrə hesablamalar ---
  const rangeWord = range === 7 ? '7 gün' : '2 həftə'
  const rangeLabel = `Son ${rangeWord}`

  const inRange = useMemo(() => logs.filter((l) => days.includes(l.date)), [logs, days])
  const weights = inRange.filter((l) => l.weightKg != null).map((l) => l.weightKg as number)
  const sleeps = inRange.filter((l) => l.sleepH != null).map((l) => l.sleepH as number)
  const firstW = weights.length > 0 ? weights[0] : null
  const lastW = weights.length > 0 ? weights[weights.length - 1] : null
  const diffW = firstW != null && lastW != null ? Number((lastW - firstW).toFixed(1)) : null
  const avgSleep = sleeps.length > 0 ? sleeps.reduce((a, b) => a + b, 0) / sleeps.length : null
  const totalCardio = inRange.reduce((a, l) => a + (l.cardioMin ?? 0), 0)

  const diffText = diffW != null ? `${diffW > 0 ? '+' : ''}${diffW.toFixed(1)} kq` : '—'

  // --- Çəki hədəfinə görə rəng: yaxınlaşır → yaşıl, uzaqlaşır → qırmızı ---
  const weightGoal = usePreLife((s) => s.weightGoal)
  const dist0 = firstW != null && weightGoal != null ? Math.abs(firstW - weightGoal) : null
  const dist1 = lastW != null && weightGoal != null ? Math.abs(lastW - weightGoal) : null
  const approaching = dist0 != null && dist1 != null ? dist1 < dist0 : null
  const diffColor =
    weightGoal == null || approaching == null || (diffW != null && diffW === 0)
      ? 'text-[var(--accent-text)]'
      : approaching
        ? 'text-emerald-600 dark:text-emerald-400'
        : 'text-red-600 dark:text-red-400'
  // Qrafikdəki çəki xətti də eyni istiqamətdə rənglənir
  const weightLineStroke =
    weightGoal == null || approaching == null
      ? 'var(--accent)'
      : approaching
        ? '#059669'
        : '#dc2626'

  let weightClause: string
  if (firstW != null && lastW != null) {
    const dir = diffW != null && diffW < 0 ? 'ərib' : 'qalxıb'
    const sign = diffW != null && diffW > 0 ? '+' : ''
    const goalClause =
      weightGoal != null
        ? approaching
          ? ` — hədəfə (${weightGoal.toFixed(1)} kq) yaxınlaşırsan`
          : approaching === false
            ? ` — hədəfdən (${weightGoal.toFixed(1)} kq) uzaqlaşırsan`
            : ''
        : ''
    weightClause = `çəki ${firstW.toFixed(1)} kq-dan ${lastW.toFixed(1)} kq-a ${dir} (${sign}${(diffW ?? 0).toFixed(1)} kq)${goalClause}`
  } else if (firstW != null) {
    weightClause = `çəki ${firstW.toFixed(1)} kq olaraq qeyd edilib`
  } else {
    weightClause = 'çəki hələ qeyd edilməyib'
  }
  const sleepClause = avgSleep != null ? `Orta yuxu ${avgSleep.toFixed(1)} saat` : 'Orta yuxu hələ qeyd edilməyib'
  const cardioClause = totalCardio > 0 ? `Plandan əlavə ${totalCardio} dəqiqə kardio` : 'Plandan əlavə kardio qeyd edilməyib'

  // --- Əməliyyatlar (statik data üzərində, yadda saxlanmır) ---
  const handleSave = (v: { weightKg: number | null; cardioMin: number | null; sleepH: number | null }) => {
    setOverrides((o) => ({ ...o, [effectiveDate]: { date: effectiveDate, ...v } }))
    toast({ title: rec ? 'Qeyd yeniləndi' : 'Qeyd yadda saxlanıldı' })
  }

  const handleDelete = () => {
    setOverrides((o) => ({ ...o, [effectiveDate]: null }))
    toast({ title: 'Qeyd silindi' })
  }

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Gym · İnkişaf"
        title="İnkişaf"
        sub="Çəki, əlavə kardio və yuxu — qeydlərinə görə statistika"
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(300px,360px)_1fr]">
        {/* SOL — gündəlik qeyd */}
        <section className="pl-card p-5">
          <p className="pl-eyebrow">
            <i aria-hidden="true" />
            Gündəlik qeyd
          </p>
          <h2 className="mt-1.5 text-[16px] font-semibold">Gündəlik qeyd</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-[var(--muted)]">
            Çəkini, plandan əlavə etdiyin kardionu və yuxu saatlarını yaz — statistika özü yığılır.
          </p>

          {/* Tarix seçici */}
          <div className="mt-4">
            <Label htmlFor="inkisaf-date" className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
              Tarix
            </Label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {[...days]
                .reverse()
                .slice(0, 7)
                .map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={d === effectiveDate}
                    onClick={() => setDate(d)}
                    className={cn(
                      'rounded-[10px] border px-2.5 py-1.5 text-[13px] font-semibold transition-colors',
                      d === effectiveDate
                        ? 'border-[var(--accent)] bg-[var(--accent)]/14 text-[var(--accent-text)]'
                        : 'border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]'
                    )}
                  >
                    {shortDate(d)}
                  </button>
                ))}
            </div>
          </div>

          <LogForm
            key={`${effectiveDate}|${rec ? 'r' : 'e'}`}
            rec={rec}
            onSave={handleSave}
            onDelete={handleDelete}
          />

          {/* Çəki hədəfi — yaxınlaşdıqca yaşıl, uzaqlaşdıqca qırmızı */}
          <GoalCard firstW={firstW} lastW={lastW} />

          <TipNote>Məsələn: «8 saat yuxu yatmışam» — yuxu sahəsinə 8 yaz.</TipNote>
        </section>

        {/* SAĞ — statistika */}
        <section className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="pl-eyebrow">
                <i aria-hidden="true" />
                Statistika
              </p>
              <h2 className="mt-1.5 text-[16px] font-semibold">Qeydlərinə əsasən — {rangeLabel}</h2>
            </div>
            <div className="flex gap-2" role="group" aria-label="Statistika dövrü">
              <button
                type="button"
                className="filter"
                aria-pressed={range === 7}
                data-active={range === 7}
                onClick={() => setRange(7)}
              >
                Son 7 gün
              </button>
              <button
                type="button"
                className="filter"
                aria-pressed={range === 14}
                data-active={range === 14}
                onClick={() => setRange(14)}
              >
                Son 2 həftə
              </button>
            </div>
          </div>

          {!mounted ? (
            /* Hidrasiya anı — bir anlıq iskelet */
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="pl-card h-[110px] animate-pulse" />
              ))}
            </div>
          ) : logs.length === 0 ? (
            /* Boş hal */
            <div className="pl-card mt-4 flex flex-col items-center justify-center px-6 py-16 text-center">
              <p className="mt-3 text-[15px] font-semibold">Hələ qeyd yoxdur — ilk qeydini əlavə et.</p>
              <p className="mt-1.5 max-w-[300px] text-[14px] leading-relaxed text-[var(--muted)]">
                Soldakı formaya çəkini, plandan əlavə kardionu və yuxu saatlarını yaz.
              </p>
            </div>
          ) : (
            <>
              {/* Stat kartları */}
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="pl-card p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Çəki dəyişimi</p>
                  <p className={cn('mt-1 text-2xl font-bold', diffColor)}>{diffText}</p>
                  <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
                    {firstW != null && lastW != null
                      ? `${firstW.toFixed(1)} → ${lastW.toFixed(1)}`
                      : firstW != null
                        ? `${firstW.toFixed(1)} kq`
                        : 'qeyd yoxdur'}
                  </p>
                  {weightGoal != null && (
                    <p className={cn('mt-1 text-[11.5px] font-bold', diffColor)}>
                      {approaching == null ? 'hədəfə doğru...' : approaching ? 'hədəfə yaxınlaşır' : 'hədəfdən uzaqlaşır'}
                    </p>
                  )}
                </div>
                <div className="pl-card p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Orta yuxu</p>
                  <p className="mt-1 text-2xl font-bold text-[var(--accent-text)]">
                    {avgSleep != null ? `${avgSleep.toFixed(1)} saat` : '—'}
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">hədəf 8 saat</p>
                </div>
                <div className="pl-card p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Əlavə kardio</p>
                  <p className="mt-1 text-2xl font-bold text-[var(--accent-text)]">{totalCardio} dəq</p>
                  <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">{rangeLabel} cəmi</p>
                </div>
                <div className="pl-card p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Qeyd edilən gün</p>
                  <p className="mt-1 text-2xl font-bold text-[var(--accent-text)]">{inRange.length}/{days.length}</p>
                  <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">{rangeLabel}</p>
                </div>
              </div>

              {/* Qrafiklər */}
              <div className="mt-4 space-y-4">
                <div className="rounded-[16px] border border-[var(--line)] bg-[var(--raised)] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Çəki dinamikası</p>
                  <div className="mt-2">
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                        <XAxis
                          dataKey="short"
                          tick={{ fontSize: 11, fill: 'var(--muted)' }}
                          axisLine={{ stroke: 'var(--line)' }}
                          tickLine={false}
                          interval="preserveStartEnd"
                          minTickGap={12}
                        />
                        <YAxis
                          domain={['auto', 'auto']}
                          tick={{ fontSize: 11, fill: 'var(--muted)' }}
                          axisLine={false}
                          tickLine={false}
                          width={44}
                          allowDecimals={false}
                        />
                        <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ stroke: 'var(--line)' }} />
                        {weightGoal != null && (
                          <ReferenceLine
                            y={weightGoal}
                            stroke="#059669"
                            strokeDasharray="5 5"
                            label={{ value: `Hədəf ${weightGoal.toFixed(1)}`, position: 'insideTopRight', fontSize: 10, fill: '#059669' }}
                          />
                        )}
                        <Line
                          type="monotone"
                          dataKey="weightKg"
                          name="Çəki"
                          stroke={weightLineStroke}
                          strokeWidth={1.5}
                          dot={{ r: 2.5, strokeWidth: 1 }}
                          connectNulls
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-[16px] border border-[var(--line)] bg-[var(--raised)] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Yuxu (saat)</p>
                  <div className="mt-2">
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                        <XAxis
                          dataKey="short"
                          tick={{ fontSize: 11, fill: 'var(--muted)' }}
                          axisLine={{ stroke: 'var(--line)' }}
                          tickLine={false}
                          interval="preserveStartEnd"
                          minTickGap={12}
                        />
                        <YAxis
                          domain={['auto', 'auto']}
                          tick={{ fontSize: 11, fill: 'var(--muted)' }}
                          axisLine={false}
                          tickLine={false}
                          width={44}
                          allowDecimals={false}
                        />
                        <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ stroke: 'var(--line)' }} />
                        <ReferenceLine y={8} stroke="var(--line-strong)" strokeDasharray="4 4" />
                        <Line
                          type="monotone"
                          dataKey="sleepH"
                          name="Yuxu"
                          stroke="var(--deep)"
                          strokeWidth={1.5}
                          dot={{ r: 2.5, strokeWidth: 1 }}
                          connectNulls
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-[16px] border border-[var(--line)] bg-[var(--raised)] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">
                    Plandan əlavə kardio (dəq)
                  </p>
                  <div className="mt-2">
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                        <XAxis
                          dataKey="short"
                          tick={{ fontSize: 11, fill: 'var(--muted)' }}
                          axisLine={{ stroke: 'var(--line)' }}
                          tickLine={false}
                          interval="preserveStartEnd"
                          minTickGap={12}
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: 'var(--muted)' }}
                          axisLine={false}
                          tickLine={false}
                          width={44}
                          allowDecimals={false}
                        />
                        <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: 'var(--tint)' }} />
                        <Bar dataKey="cardioMin" name="Kardio" fill="var(--accent)" radius={[6, 6, 0, 0]} barSize={22} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Xülasə */}
              <p className="mt-4 text-[13.5px] leading-relaxed text-[var(--muted)]">
                Son {rangeWord} xülasəsi: {weightClause}. {sleepClause}. {cardioClause}.
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
